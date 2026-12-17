import { authorizePreview, unauthorized } from "./auth";
import { withSecurityHeaders } from "./headers";

interface Env {
  ASSETS: Fetcher;
  PREVIEW_PASSWORD?: string;
}

function log(message: string, fields: Record<string, string | number> = {}): void {
  console.log(JSON.stringify({ message, ...fields }));
}

export default {
  async fetch(request, env): Promise<Response> {
    const password = env.PREVIEW_PASSWORD;
    if (typeof password === "string" && password.length > 0) {
      const allowed = await authorizePreview(request.headers.get("authorization"), password);
      if (!allowed) {
        log("preview auth rejected", { path: new URL(request.url).pathname });
        return withSecurityHeaders(unauthorized());
      }
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return withSecurityHeaders(
        new Response("Method not allowed.", {
          status: 405,
          headers: { allow: "GET, HEAD" },
        }),
      );
    }

    const asset = await env.ASSETS.fetch(request);
    return withSecurityHeaders(asset);
  },
} satisfies ExportedHandler<Env>;
