import { describe, expect, it } from "vitest";
import { authorizePreview, decodeBasic, timingSafeEqual, unauthorized } from "../worker/auth";

function basic(user: string, pass: string): string {
  return `Basic ${Buffer.from(`${user}:${pass}`, "utf8").toString("base64")}`;
}

describe("preview auth", () => {
  it("allows the request when the secret is unset", async () => {
    expect(await authorizePreview(null, undefined)).toBe(true);
    expect(await authorizePreview(null, "")).toBe(true);
  });

  it("accepts the preview user with a matching password", async () => {
    expect(await authorizePreview(basic("preview", "s3cret"), "s3cret")).toBe(true);
  });

  it("rejects a wrong user, a wrong password, and a missing header", async () => {
    expect(await authorizePreview(basic("other", "s3cret"), "s3cret")).toBe(false);
    expect(await authorizePreview(basic("preview", "nope"), "s3cret")).toBe(false);
    expect(await authorizePreview(null, "s3cret")).toBe(false);
    expect(await authorizePreview("Bearer s3cret", "s3cret")).toBe(false);
  });

  it("compares the whole password, including characters after a colon", async () => {
    expect(decodeBasic(basic("preview", "a:b")).pass).toBe("a:b");
    expect(await authorizePreview(basic("preview", "a:b"), "a:b")).toBe(true);
    expect(await timingSafeEqual("short", "much-longer-value")).toBe(false);
  });

  it("answers 401 without echoing the secret", () => {
    const response = unauthorized();
    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toContain('realm="preview"');
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
