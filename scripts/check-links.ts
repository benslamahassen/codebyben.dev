import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { themeScriptHash } from "../worker/headers";
import { apexHost, githubUser } from "../src/data/slugs";

const dist = resolve("dist");
const errors: string[] = [];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function exists(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function resolveInternal(pathname: string): string | null {
  const clean = pathname.split("#")[0]?.split("?")[0] ?? "/";
  if (clean === "/") return exists(join(dist, "index.html")) ? join(dist, "index.html") : null;
  const relative = clean.replace(/^\//, "");
  const candidates = [
    join(dist, relative),
    join(dist, `${relative}.html`),
    join(dist, relative, "index.html"),
  ];
  return candidates.find((candidate) => exists(candidate)) ?? null;
}

const htmlFiles = walk(dist).filter((file) => file.endsWith(".html"));
if (!htmlFiles.length) errors.push("dist has no HTML. Run pnpm build first.");

const required = [
  "index.html",
  "404.html",
  "rss.xml",
  "sitemap-index.xml",
  "robots.txt",
  "favicon.svg",
  "apple-touch-icon.png",
  "og/home.png",
];
for (const file of required) {
  if (!exists(join(dist, file))) errors.push(`missing dist/${file}`);
}

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const label = file.slice(dist.length + 1);
  if (!html.includes("<html") || !html.includes('lang="en"')) errors.push(`${label} missing lang`);
  const headings = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (headings !== 1) errors.push(`${label} has ${headings} h1 elements`);
  if (!html.includes('class="skip"') || !html.includes('href="#main"')) {
    errors.push(`${label} missing skip link`);
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1] ?? "");
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) errors.push(`${label} duplicate id #${id}`);
    seen.add(id);
  }
  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(img[0])) errors.push(`${label} has an img without alt`);
  }

  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
    (match) => match[1] ?? "",
  );
  const executable = inline.filter(
    (body) => body.trim().length > 0 && !body.trim().startsWith("{"),
  );
  if (executable.length !== 1) {
    errors.push(`${label} has ${executable.length} inline scripts; expected the theme script only`);
  } else {
    const digest = createHash("sha256")
      .update(executable[0] ?? "")
      .digest("base64");
    if (themeScriptHash !== `sha256-${digest}`) {
      errors.push(`${label} theme script hash does not match the CSP (${digest})`);
    }
  }

  for (const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const raw = match[1] ?? "";
    if (raw.startsWith("mailto:") || raw.startsWith("data:")) continue;
    let url: URL;
    try {
      url = new URL(raw, "https://codebyben.dev");
    } catch {
      errors.push(`${label} has an unparseable link ${raw}`);
      continue;
    }
    const internal =
      url.hostname === apexHost || url.hostname === `www.${apexHost}` || raw.startsWith("/");
    if (!internal) continue;
    const target = resolveInternal(url.pathname);
    if (!target) {
      errors.push(`${label} broken internal link ${raw}`);
      continue;
    }
    if (url.hash) {
      const id = url.hash.slice(1);
      const host = readFileSync(target, "utf8");
      if (!host.includes(`id="${id}"`)) errors.push(`${label} broken anchor ${raw}`);
    }
  }
}

const sitemap = join(dist, "sitemap-index.xml");
if (exists(sitemap)) {
  const index = readFileSync(sitemap, "utf8");
  const children = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
  for (const loc of children) {
    const name = loc.split("/").pop();
    if (!name || !exists(join(dist, name))) errors.push(`sitemap child missing: ${loc}`);
    else {
      const body = readFileSync(join(dist, name), "utf8");
      for (const page of body.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        const pageUrl = new URL(page[1] ?? "https://codebyben.dev/");
        if (!resolveInternal(pageUrl.pathname))
          errors.push(`sitemap loc missing ${pageUrl.pathname}`);
      }
    }
  }
}

const external = new Set<string>();
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  for (const match of html.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    const href = match[1] ?? "";
    try {
      const host = new URL(href).hostname;
      if (host === apexHost || host === `www.${apexHost}`) continue;
    } catch {
      errors.push(`unparseable external link ${href}`);
      continue;
    }
    external.add(href);
  }
}

const profile = `https://github.com/${githubUser}`;
const optional = [...external].filter((href) => href !== profile);
if (external.has(profile)) {
  const status = await head(profile);
  if (status === null) errors.push(`could not reach ${profile}`);
  else if (status >= 400) errors.push(`${profile} returned ${status}`);
}

const reports: string[] = [];
for (const href of optional) {
  const status = await head(href);
  reports.push(`${status ?? "unreachable"} ${href}`);
  if (status !== null && status >= 400 && !isDeclaredProject(href)) {
    errors.push(`${href} returned ${status}`);
  }
}

if (reports.length) {
  console.log(JSON.stringify({ message: "external links", reports }));
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(JSON.stringify({ message: "links ok", pages: htmlFiles.length }));

function isDeclaredProject(href: string): boolean {
  try {
    const url = new URL(href);
    if (url.hostname === "github.com") {
      return url.pathname.startsWith(`/${githubUser}/`);
    }
    return url.hostname.endsWith(`.${apexHost}`);
  } catch {
    return false;
  }
}

async function head(href: string): Promise<number | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(href, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": "codebyben-dev-link-check" },
    });
    return response.status;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
