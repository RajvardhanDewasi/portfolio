import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

const origin = process.env.SITE_URL || (process.env.NETLIFY === "true" ? process.env.URL : undefined);
if (process.env.NETLIFY === "true" && !origin) {
  throw new Error("Set SITE_URL to the portfolio's public HTTPS origin.");
}
if (origin) {
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.href !== url.origin + "/" ||
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    throw new Error("Use a public HTTPS origin without a path, credentials or query for SITE_URL.");
  }
}
export default defineConfig({
  output: "static",
  build: { format: "directory" },
  site: origin,
  integrations: origin ? [sitemap({ filter: (url) => !/\/(?:404|contact)(?:\.html|\/)?$/.test(url) })] : [],
  devToolbar: { enabled: false },
});
