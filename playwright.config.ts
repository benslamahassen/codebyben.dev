import { defineConfig } from "@playwright/test";

const previewPassword = process.env.PREVIEW_PASSWORD ?? "preview-secret";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  webServer: [
    {
      command: "pnpm exec astro preview --host 127.0.0.1 --port 4322",
      url: "http://127.0.0.1:4322",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command:
        "printf 'PREVIEW_PASSWORD=%s\\n' \"$PREVIEW_PASSWORD\" > /tmp/codebyben-preview.env && pnpm exec wrangler dev --local --ip 127.0.0.1 --port 8788 --env-file /tmp/codebyben-preview.env",
      env: { ...process.env, PREVIEW_PASSWORD: previewPassword },
      url: "http://127.0.0.1:8788",
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
  projects: [
    {
      name: "static",
      testMatch: "preview.spec.ts",
      use: { baseURL: "http://127.0.0.1:4322" },
    },
    {
      name: "worker",
      testMatch: "worker-theme.spec.ts",
      use: {
        baseURL: "http://127.0.0.1:8788",
        httpCredentials: { username: "preview", password: previewPassword },
      },
    },
  ],
});
