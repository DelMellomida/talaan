# ADR 002 — Cloudflare Pages

**Status:** Approved

**Date:** 2026-11-29

**Updated:** 2026-11-30

The approved production target is Cloudflare Pages on the Free plan at `https://talaan.pages.dev`. Use `pnpm build` and publish its `dist/` directory as static HTML, CSS, JavaScript, and assets. The deployment uses static Pages only, with no Pages Functions or Worker entry point. The tracker processes and stores financial data in the browser.

Cloudflare currently recommends Workers Static Assets for new static sites and supports script-free deployment of the same Astro output there. Workers Static Assets remains an alternative. The project's approved choice is Pages at the stated production origin, following Cloudflare's supported Astro Pages workflow.

Ship `public/_headers` as `dist/_headers` so Pages applies the rules to static responses. Before release, verify the Free plan asset limits, custom 404 response, public URLs and redirects, noindex handling of `/app` and `/app/`, and CSP and other HTTP headers on the served responses. This ADR records the target. Deployment and its verification require separate authorization.

Sources checked on 2026-11-30:

- [Deploy Astro to Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/)
- [Pages custom response headers](https://developers.cloudflare.com/pages/configuration/headers/)
- [Pages Free plan limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Cloudflare's recommendation for new projects](https://developers.cloudflare.com/workers/best-practices/#use-workers-static-assets-for-new-projects)
