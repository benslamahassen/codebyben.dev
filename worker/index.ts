import bakedStars from "../src/data/stars.json";
import { projectSlugs } from "../src/data/slugs";
import { fetchRepoStars } from "../src/lib/github";
import { canonicalRedirect, withSecurityHeaders } from "./headers";

function fallbackStars(): Record<string, number | null> {
  const stars: Record<string, number | null> = {};
  const baked = bakedStars as Record<string, unknown>;
  for (const slug of projectSlugs) {
    stars[slug] = typeof baked[slug] === "number" ? baked[slug] : null;
  }
  return stars;
}

const STAR_CACHE_SECONDS = 60 * 60 * 6;

function log(message: string, fields: Record<string, string | number> = {}): void {
  console.log(JSON.stringify({ message, ...fields }));
}

async function starsResponse(request: Request, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { allow: "GET, HEAD" } });
  }

  const cacheKey = new Request(new URL("/api/stars", request.url).toString(), { method: "GET" });
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  try {
    const stars = await fetchRepoStars(projectSlugs);
    const response = new Response(JSON.stringify({ stars }), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": `public, max-age=${STAR_CACHE_SECONDS}`,
      },
    });
    ctx.waitUntil(caches.default.put(cacheKey, response.clone()));
    return response;
  } catch (error) {
    console.error(
      JSON.stringify({
        message: "star fetch failed",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return new Response(JSON.stringify({ stars: fallbackStars() }), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=60",
      },
    });
  }
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    try {
      const target = canonicalRedirect(request.url, request.headers.get("host"));
      if (target) {
        log("canonical redirect", { path: url.pathname });
        return withSecurityHeaders(Response.redirect(target, 301));
      }
      if (url.pathname === "/api/stars") {
        return withSecurityHeaders(await starsResponse(request, ctx));
      }
      return withSecurityHeaders(await env.ASSETS.fetch(request));
    } catch (error) {
      console.error(
        JSON.stringify({
          message: "request failed",
          path: url.pathname,
          error: error instanceof Error ? error.message : String(error),
        }),
      );
      return withSecurityHeaders(new Response("Something went wrong.", { status: 500 }));
    }
  },
} satisfies ExportedHandler<Env>;
