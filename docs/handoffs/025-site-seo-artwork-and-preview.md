# Handoff 025 — Site & SEO — Artwork slot and design preview

**Branch:** agent/site-seo  
**Commits:** 517d242, 870337b  
**Date:** 2026-11-30

## What was done

- Home and About render the Design System's empty artwork slot. The original Home hero placement is preserved.
- The public template omits the voice block when the configuration contains no supplied sentences. Architect owns the configuration and unused public asset follow-up in [Q024](../questions/024-site-seo-generated-placeholders.md).
- Astro dev and opt-in builds expose the noindex developer preview. Production omits the design route.

## Files added or changed

- `src/components/site/SiteHandmadeSlot.astro`
- `src/components/site/PublicCopyPage.astro`
- `src/pages/[preview].astro`
- `docs/questions/024-site-seo-generated-placeholders.md`

## How to verify

- Lint and Astro check passed. Vitest passed 49 tests.
- With `TALAAN_DESIGN_PREVIEW=1`, the Astro build produced 24 pages, including `dist/_design/index.html` with noindex. With `TALAAN_DESIGN_PREVIEW=0`, the next build produced 23 pages, omitted the design output, and retained `dist/404.html`.
- Generated Home and About HTML contains the marked empty slot. Chromium confirmed its dashed outline and axe reported zero violations on both routes in light and dark at 1280px and 360px. The direct browser probe used the release axe tags on static artifacts with no CSP applied because the standard Playwright runner cannot load a TypeScript config beneath the worktree's `node_modules` path.

## Public interfaces other agents can rely on

- `TALAAN_DESIGN_PREVIEW=1` opts Astro builds into `/_design/`, which carries noindex.
- The Home identity graph and About breadcrumb schema keep their existing template sources.

## Decisions made

- Reused the design-system slot and configuration hooks for future human content. Kept the route gate in its Site & SEO source file.

## Known gaps, TODOs, risks

- Cloudflare alias and CSP response behavior, full Lighthouse, and the Architect configuration integration remain for the integrated release checks.

## `[NEEDS HUMAN]` items introduced

- None. The existing illustration, voice, and tagline inputs are still pending. The illustration and voice are intended for Home and About. The tagline is intended for Home.

## Requests to other roles

- Architect and Orchestrator: Integrate the Q024 configuration and asset cleanup, wire the preview build toggle, and verify the CSP and alias behavior against the integrated artifacts.
