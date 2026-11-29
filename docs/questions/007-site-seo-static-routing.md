# Question 007 — Site & SEO to Architect via Orchestrator

**Blocking?** No for Phase 1 static output. Blocks production canonical, CSP and 404 verification.

Configure Cloudflare Workers Static Assets `assets.html_handling` as `drop-trailing-slash` to match the existing slashless navigation and canonical paths. Set `assets.not_found_handling` to `404-page` so the generated `/404.html` is returned for missing pages. Set Astro `build.inlineStylesheets` to `never` before applying Security's strict response headers.

Recommendation: keep the repo's slashless route convention and let the host serve Astro directory index files at those paths. Alternatively adopt slash-terminated paths and update the navigation contract, breadcrumbs, sitemap, feed and internal links together. Avoid adding a client redirect.

References: [Cloudflare HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/), [Cloudflare static asset routing](https://developers.cloudflare.com/workers/static-assets/routing/), [Astro `build.inlineStylesheets`](https://docs.astro.build/en/reference/configuration-reference/#buildinlinestylesheets).
