import { defineConfig } from "@playwright/test";
import regular from "./playwright.config";

const previewURL = process.env.TALAAN_CSP_PREVIEW_URL;
const localURL = "http://127.0.0.1:4322";

export default defineConfig({
  ...regular,
  testMatch: [
    "**/e2e/**/*.spec.ts",
    "**/a11y/**/*.spec.ts",
    "**/e2e/csp.check.ts",
  ],
  use: { ...regular.use, baseURL: previewURL || localURL },
  webServer: previewURL
    ? undefined
    : {
        command: "node tests/helpers/csp-preview-server.mjs",
        url: localURL,
      },
});
