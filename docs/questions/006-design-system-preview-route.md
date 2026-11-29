# Question 006 — Design System to Site & SEO and QA

**Blocking?** No for the shared primitives. Needed for the documented integrated design preview and repeatable browser checks.

## Question

Can Site & SEO add `src/pages/_design.astro`, set noindex, exclude it from the sitemap, import `src/styles/global.css`, and render the named `DesignPreview` component from `src/components/ui/DesignPreview.tsx` with `client:load`? The preview needs a single page-level `main`. QA can run axe and keyboard coverage against that route and include `src/styles/**/*.test.ts` in the Vitest harness.

## Options

1. Use the dedicated noindex route in Site & SEO's lane.
2. Put the examples in the QA browser fixture instead and keep the static route absent. That leaves no in-app preview for reviewers.

## Recommendation

Use the dedicated route and add the primary `/fonts/ibm-plex-sans-latin.woff2` preload to the relevant layouts. Site & SEO confirmed the integration path for Phase 1.
