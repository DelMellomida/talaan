/* global module, require, URL */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Lighthouse CI loads CommonJS configs.
const { builtRoutes, isPublicPage } = require("./tests/perf/built-routes.mjs");

const url = builtRoutes()
  .filter(isPublicPage)
  .map((route) => new URL(route, "http://localhost").href);

if (url.length === 0) {
  throw new Error(
    "No public HTML pages in dist. Build the site before running Lighthouse.",
  );
}

module.exports = {
  ci: {
    collect: { staticDistDir: "./dist", url, numberOfRuns: 3 },
    assert: {
      assertions: Object.fromEntries(
        ["performance", "accessibility", "best-practices", "seo"].map(
          (category) => [
            `categories:${category}`,
            ["error", { minScore: 0.95, aggregationMethod: "median" }],
          ],
        ),
      ),
    },
  },
};
