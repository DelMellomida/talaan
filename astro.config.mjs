import preact from "@astrojs/preact";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  integrations: [preact({
    compat: true
  })],
  vite: {
    esbuild: {
      jsxFactory: "h",
      jsxFragment: "Fragment",
      jsxImportSource: "preact",
    },
  },
});
