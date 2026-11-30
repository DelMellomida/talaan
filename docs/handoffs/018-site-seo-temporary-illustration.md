# Handoff 018 — Site & SEO — Temporary illustration

**Branch:** `agent/site-seo`

**Commit:** `8b3b3bd` (implementation)

**Date:** 2026-11-30

## What was done

- Replaced the empty artwork slot on Home and About with an original geometric ledger illustration. Both pages use one Site-owned component and show a visible “Temporary illustration” caption.
- The decorative SVG is hidden from assistive technology and does not take focus. Its same-origin stylesheet uses the existing light and dark design tokens and contains no inline style attribute or script.

## Files added or changed

- `src/components/site/SiteHandmadeSlot.astro`
- `src/components/site/temporary-ledger.css`

## How to verify

- `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` passed. Vitest passed 49 tests, and Astro built nine pages. Typecheck reported only the existing scaffold test hint.
- Checked `dist/index.html` and `dist/about/index.html` for the marked decorative SVG, visible caption, and the same emitted stylesheet. Verified the SVG figure contains no inline style attribute, script, or remote URL.

## Public interfaces other agents can rely on

- Home and About still consume `SiteHandmadeSlot.astro` with no props. The shared Design System placeholder is unchanged.

## Decisions made

- Used an inline vector with a separate stylesheet for the temporary asset. Both pages remain static.

## Known gaps, TODOs, risks

- Verification used local build artifacts. No deployment was performed.

## `[NEEDS HUMAN]` items

- Supply the final hand-made asset for Home and About. The source component marks where it should replace the temporary illustration.

## Requests to other roles

- Orchestrator: keep the final hand-made asset in the release register.
