import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { canonicalRedirect, contentSecurityPolicy, themeScriptHash } from "../worker/headers";
import { publicPath } from "../src/lib/paths";

describe("worker http", () => {
  it("redirects www to the apex and leaves local and apex requests alone", () => {
    expect(canonicalRedirect("https://www.codebyben.dev/notes?x=1", "www.codebyben.dev")).toBe(
      "https://codebyben.dev/notes?x=1",
    );
    expect(canonicalRedirect("http://www.codebyben.dev/", "www.codebyben.dev")).toBe(
      "https://codebyben.dev/",
    );
    expect(canonicalRedirect("http://codebyben.dev/", "127.0.0.1:8787")).toBeNull();
    expect(canonicalRedirect("https://codebyben.dev/notes", "codebyben.dev")).toBeNull();
    expect(canonicalRedirect("https://codebyben.dev/notes.html", "codebyben.dev")).toBeNull();
    expect(canonicalRedirect("https://foundry.codebyben.dev/", "foundry.codebyben.dev")).toBeNull();
  });

  it("strips the static file extension from public paths", () => {
    expect(publicPath("/index.html")).toBe("/");
    expect(publicPath("/notes.html")).toBe("/notes");
    expect(publicPath("/notes/you-rent-the-model.html")).toBe("/notes/you-rent-the-model");
    expect(publicPath("/")).toBe("/");
  });

  it("allows the inline theme script by hash and nothing else inline", () => {
    const source = readFileSync("src/scripts/theme-init.js");
    const digest = createHash("sha256").update(source).digest("base64");
    expect(themeScriptHash).toBe(`sha256-${digest}`);
    expect(contentSecurityPolicy).toContain(`'${themeScriptHash}'`);
    const scriptSrc = contentSecurityPolicy.split(";").find((part) => part.includes("script-src"));
    expect(scriptSrc).not.toContain("unsafe-inline");
    expect(contentSecurityPolicy).toContain("style-src 'self' 'unsafe-inline'");
  });
});
