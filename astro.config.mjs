import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

import { origin } from "./scripts/origin.mjs";

export default defineConfig({
  output: "static",
  build: { format: "directory" },
  site: origin,
  integrations: [sitemap({ filter: (url) => !/\/(?:404|contact)(?:\.html|\/)?$/.test(url) })],
  devToolbar: { enabled: false },
});
