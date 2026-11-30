# Handoff 006 — QA — Phase 2 baseline

**Branch:** `agent/qa`

**Commit:** `997a906`

**Date:** 2026-11-30

## What was done

- Corrected the Lighthouse route filter to exclude the developer-only `/_design/` preview. The same preview remains covered by the shared axe and network checks.
- Added regression cases for public route selection, including similarly named paths that must stay eligible.
- Prepared a fabricated first-slice ledger with fixed dates, explicit major-unit form values, and verified centavo expectations for accounts and dashboard totals.

## Files added/changed

- `tests/perf/built-routes.mjs`, `tests/perf/built-routes.test.mjs`, and `vitest.config.ts`
- `tests/e2e/fixtures/app-scenario.ts` and `tests/e2e/fixtures/README.md`

## How to verify

- Frozen install passed after refreshing the generated links in the relocated worktree. Lint, typecheck, and the nine-page build passed.
- Vitest passed 60 tests across ten files. Playwright passed 60 tests across the desktop and 360px Chromium projects.
- Lighthouse resolved seven public routes and kept all four 0.95 median assertions. A fresh run is collecting three samples per route in `coverage/.qa-lhci-phase2/.lighthouseci/`. Route eligibility is verified. Final scores remain pending. The existing worktree-level `.lighthouseci/` reports were preserved.

## Public interfaces other agents can rely on

- `APP_SCENARIO` contains deterministic data for the initial account and ledger tests.

## Decisions made

- Browser tests will create records through the real onboarding, Accounts, and Transactions UI in a fresh browser context.
- Run app flow tests against a pinned App UI checkpoint before integration. No app checkout or supported app flow was available for this baseline.

## Known gaps, TODOs, risks

- The baseline browser checks cover emitted static routes. New application behavior remains to be verified once App UI hands off its first slice.
- The freshly collected Lighthouse report still needs its final assertion results.

## `[NEEDS HUMAN]` items introduced

- None.

## Requests to other roles

- App UI should provide the first testable commit, onboarding and data-readiness markers, transaction controls and expected account and dashboard display labels. The route and primary form ID list has already been shared through the Orchestrator.
