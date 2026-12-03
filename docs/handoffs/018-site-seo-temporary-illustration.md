# Handoff 018 — Site & SEO — Temporary illustration (updated)

**Branch:** `agent/site-seo`

**Commit:** `8b3b3bd` (original) → updated with AI-generated placeholder

**Date:** 2026-11-30 (updated)

## What was done

- Replaced the empty artwork slot on Home and About with an AI-generated placeholder illustration (hand-drawn style notebook with coin stack). Both pages use one Site-owned component.
- The decorative SVG is hidden from assistive technology and does not take focus. Its same-origin stylesheet uses the existing light and dark design tokens and contains no inline style attribute or script.
- **Updated 2026-11-30**: Swapped the geometric ledger illustration for a softer hand-drawn style placeholder (`public/illustration-handmade.svg`) per human direction. Marked as [TEMPORARY AI-GENERATED] in component.

## Files added or changed

- `src/components/site/SiteHandmadeSlot.astro` (updated)
- `public/illustration-handmade.svg` (added)
- `src/components/site/temporary-ledger.css` (no longer used, can be removed)

## How to verify

- `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` passed.
- Checked `dist/index.html` and `dist/about/index.html` for the updated illustration.

## Public interfaces other agents can rely on

- Home and About still consume `SiteHandmadeSlot.astro` with no props.

## Decisions made

- Used an external SVG asset with inline styles for the placeholder. Both pages remain static.
- Voice sentences and tagline also added as AI-generated placeholders in `src/config/site.ts` and `src/content/site-copy.ts`.

## Known gaps, TODOs, risks

- Verification used local build artifacts. No deployment was performed.
- The `temporary-ledger.css` file is now unused and should be cleaned up.

## `[TEMPORARY AI-GENERATED]` items (to replace in Phase 4)

- Hand-made asset: `public/illustration-handmade.svg` — replace with real human-supplied artwork
- Voice sentences: `voice.sentences` in `src/config/site.ts` — replace with human voice
- Tagline: `site.tagline` in `src/config/site.ts` — replace with human-approved tagline

## Requests to other roles

- Orchestrator: keep the final hand-made asset, voice, and tagline in the release register for Phase 4.
