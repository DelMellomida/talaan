import { defineConfig } from "@playwright/test";
import { builtRoutes } from "./tests/perf/built-routes.mjs";

const baseURL = "http://127.0.0.1:4321";
const hasBuiltPages = builtRoutes().length > 0;

export default defineConfig({
  testDir: "./tests",
  testMatch: ["**/e2e/**/*.spec.ts", "**/a11y/**/*.spec.ts"],
  use: { baseURL, serviceWorkers: "block" },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    {
      name: "chromium-360",
      use: {
        browserName: "chromium",
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  ...(hasBuiltPages
    ? {
        webServer: {
          command: "pnpm exec astro preview --host 127.0.0.1 --port 4321",
          env: { ASTRO_TELEMETRY_DISABLED: "1" },
          port: 4321,
        },
      }
    : {}),
});
