import { expect, test } from "@playwright/test";

test("theme toggle works under the Worker CSP", async ({ page }) => {
  const denied = await fetch("http://127.0.0.1:8788/");
  expect(denied.status).toBe(401);
  expect(denied.headers.get("www-authenticate") ?? "").toMatch(/basic/i);

  const cspMessages: string[] = [];
  page.on("console", (message) => {
    const text = message.text();
    if (/content security policy|refused to (execute|load)/i.test(text)) cspMessages.push(text);
  });
  page.on("pageerror", (error) => {
    if (/content security policy/i.test(error.message)) cspMessages.push(error.message);
  });
  await page.addInitScript(() => {
    const record = (event: SecurityPolicyViolationEvent) => {
      const violations = (window as Window & { __csp?: string[] }).__csp ?? [];
      violations.push(`${event.violatedDirective} ${event.blockedURI}`);
      (window as Window & { __csp?: string[] }).__csp = violations;
    };
    document.addEventListener("securitypolicyviolation", record);
  });

  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("theme"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  await page.emulateMedia({ colorScheme: "dark" });
  await page.evaluate(() => localStorage.removeItem("theme"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const toLight = page.getByRole("button", { name: "Switch to light theme" });
  await expect(toLight).toHaveAttribute("aria-pressed", "true");

  await toLight.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  const response = await page.request.get("/");
  const policy = response.headers()["content-security-policy"] ?? "";
  const scriptSrc = policy.match(/script-src[^;]*/)?.[0] ?? "";
  expect(scriptSrc).toContain("'self'");
  expect(scriptSrc).not.toContain("unsafe-inline");
  await expect(page.locator('script[src="/theme.js"]')).toHaveCount(1);
  expect(await page.locator("script:not([src])").count()).toBe(1);
  expect(await page.evaluate(() => (window as Window & { __csp?: string[] }).__csp ?? [])).toEqual(
    [],
  );
  expect(cspMessages).toEqual([]);
});
