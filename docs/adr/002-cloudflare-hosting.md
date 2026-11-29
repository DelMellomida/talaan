# ADR 002 — Cloudflare Workers Static Assets

**Status:** Proposed for human approval

**Date:** 2026-11-29

Deploy the output of `pnpm build` from `dist/` to Cloudflare Workers Static Assets in assets-only mode. Configure Wrangler with `assets.directory` pointing at `./dist` and omit a Worker script entry point. The Cloudflare resource serves static HTML, CSS, JavaScript and assets. The tracker processes and stores financial data in the browser.

Cloudflare's current best practices recommend Workers Static Assets for new sites and explicitly describe script-free deployment. Cloudflare Pages supports static hosting and remains a viable alternative. Workers Static Assets is the documented recommendation for this new project. Use the Workers Free plan and verify applicable asset limits before release. Cloudflare lists ordinary static asset requests as free and unlimited.

Deliver the authored `public/_headers` through Astro's `dist/_headers` output so Cloudflare applies it to static responses. Configure a custom HTML 404 when Site & SEO adds that page. Validate public URLs, redirects, both `/app` and `/app/` noindex behavior, CSP, and live headers in deployment verification. The production domain remains `[NEEDS HUMAN]`.

Sources checked on 2026-11-29:

- [Cloudflare's recommendation for new projects](https://developers.cloudflare.com/workers/best-practices/#use-workers-static-assets-for-new-projects)
- [Static asset routing](https://developers.cloudflare.com/workers/static-assets/)
- [Custom response headers](https://developers.cloudflare.com/workers/static-assets/headers/)
- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
