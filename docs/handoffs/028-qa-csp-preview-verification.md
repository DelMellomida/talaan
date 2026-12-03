# Handoff 028 — QA — Enforcing CSP preview

**Branch:** `agent/qa`  
**Date:** 2026-11-30

## What was done

- Added an enforcing static preview server that reads the generated `dist/_headers`. It applies matching header rules in order and handles replacement without sharing mutable response state.
- Added exact effective CSP and non-CSP response header assertions for the generated manifest, alias redirects, representative query strings, fallback routes, and cacheable assets. The CSS regression test checks MIME before and after 404 responses.
- Verified the tracker and design chart controls hydrate and change state without CSP violation events or browser console violations. A disposable browser-only fixture proves the response policy blocks an unapproved inline script.

## Files added or changed

- `playwright.csp.config.ts`, `tests/e2e/csp.check.ts`, `tests/helpers/csp-preview-server.mjs`, and `tests/helpers/static-headers.mjs`

## How to verify

- Run `pnpm build` and `pnpm preview:csp`. Repeat with `pnpm build:preview` to exercise the developer design route.
- For an authorized Cloudflare Pages preview, set `TALAAN_CSP_PREVIEW_URL` to the deployed origin and keep the matching build artifact and its manifest locally. Run `pnpm preview:csp`. It uses the deployed origin and skips starting the local server.
- Lint and typecheck passed. The 10 targeted browser tests passed against the Architect's generated 24-page developer artifact in desktop Chromium and a 360px viewport.

## Public interfaces other agents can rely on

- The separate Playwright config keeps the regular Astro preview suite independent and adds the CSP checks when the enforcing config is selected.
- The test expects the Architect's generated manifest at `.astro/csp-manifest.json`.

## Decisions made

- The local server models the exact paths and trailing splats used by the project. Deployed verification is the authority for Cloudflare route and alias behavior.
- Expected browser response policies come from the baseline and the reviewed manifest. The local server enforces the generated headers directly.

## Known gaps, TODOs, risks

- Run the full enforcing suite on the integrated production and design builds. The production-only design exclusion and deployed Cloudflare behavior have currently only been encoded as assertions.
- Release still requires Security review of actual deployment evidence.

## `[NEEDS HUMAN]` items introduced

- None.

## Requests to other roles

- Architect should expose `pnpm preview:csp` as `playwright test --config=playwright.csp.config.ts`.
- Orchestrator and Security should record actual preview results for the integrated artifact.
