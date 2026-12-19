import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { securityHeaders } from "../worker/headers";

function parseJsonc(source: string): { name?: string; workers_dev?: boolean; routes?: unknown } {
  const withoutComments = source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(withoutComments) as { name?: string; workers_dev?: boolean; routes?: unknown };
}

describe("preview worker config", () => {
  it("is workers.dev only, named codebyben-preview, and always noindex", () => {
    const config = parseJsonc(readFileSync("wrangler.jsonc", "utf8"));
    expect(config.name).toBe("codebyben-preview");
    expect(config.workers_dev).toBe(true);
    expect(config.routes).toBeUndefined();
    expect(securityHeaders["x-robots-tag"]).toBe("noindex, nofollow");
  });
});
