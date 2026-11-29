# Handoff 005 — QA — Phase 1 harness checkpoint

**Branch:** `agent/qa`

**Commit:** `880b822`

**Date:** 2026-11-30

## What was done

- Configured desktop Chromium and a 360px mobile Chromium profile. CI builds the static site before running browser gates.
- Added a network check that records HTTP, HTTPS and WebSocket attempts to other origins. It blocks routed requests to other origins and records redirects and popups via the context observer. A synthetic smoke test checks detection without contacting an outside server.
- Added axe checks for light and dark with WCAG 2.0 through 2.2 A/AA tags, plus a synthetic test proving a known issue is reported.
- Added local Lighthouse CI with all four category thresholds at 0.95, a deterministic backup fixture and seeding plan, a manual accessibility checklist, and inclusion of Security tests in the default Vitest gate.

## Files added/changed

- `playwright.config.ts`, `vitest.config.ts`, `lighthouserc.cjs`, `.github/workflows/ci.yml`
- `tests/e2e/`, `tests/a11y/`, `tests/perf/`
- `docs/questions/001-qa-harness-dependencies.md`, `docs/questions/002-qa-app-screen-fixture.md`

## How to verify

- Frozen install, lint and baseline unit tests passed. Vitest passed four tests across three files before the separate Security branch was integrated. Route filtering passed a direct Node check.
- Typecheck awaits `@axe-core/playwright`. Playwright cannot load TypeScript configs or tests when the checkout lives beneath `node_modules`. Verify from a checkout outside that directory.
- Once the dependencies land, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm exec playwright install chromium`, then `pnpm e2e`. Run `pnpm lighthouse` against the integrated static build with Chrome available.

## Public interfaces other agents can rely on

- `DEMO_BACKUP` satisfies the versioned backup contract. Browser tests can use `guardNetwork(context, origin)` to track same-origin policy violations across app interactions.

## Decisions made

- The static route inventory comes from emitted HTML. The Lighthouse gate covers public pages, excluding the app and custom 404. Network and axe checks include the app entry and 404 when present.
- Test contexts are fresh per test. Seed and clear app IndexedDB using normal backup import and demo controls once App UI exposes them.
- Lighthouse runs locally and does not upload reports. The threshold applies to the median of three runs per public page.

## Known gaps, TODOs, risks

- **Do not merge this checkpoint.** Freeze the test dependencies and scripts, then rerun the full gate in a checkout outside `node_modules`.
- The Phase 0 scaffold has no emitted pages. Live page tests, the client-side app screen walk and fixture seeding remain to be verified against the integrated site and app.

## `[NEEDS HUMAN]` items introduced

- None.

## Requests to other roles

- Architect should add the two test-only dependencies and commands through the Orchestrator.
- App UI should document navigation and readiness and identify safe import and clear controls.
