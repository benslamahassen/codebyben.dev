import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://codebyben.dev",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [sitemap()],
});
