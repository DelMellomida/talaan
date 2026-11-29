# Handoff 014 — Orchestrator — Phase 1 partial merge

**Branch:** main   **Date:** 2026-11-30

## What was done

- Merged the Architect test-tooling dependency commit (`064ea66`) first to unblock QA and Data
  Layer verification (adds `@axe-core/playwright`, `@lhci/cli`, `@vitest/coverage-v8`,
  `fake-indexeddb`, plus `dexie` and `exceljs` runtime deps already on main).
- Merged Phase 1 branches in dependency-safe order: Core Logic → Design System → Site & SEO →
  Security (draft baseline).
- Added `docs/ARCHITECTURE.md` (human requested it for the open-source repo).
- Filed `docs/questions/013-orchestrator-domain-config.md` routing the `talaan.app` origin change
  to the Architect (owner of `src/config/site.ts`).
- Updated `docs/STATUS.md` to reflect merges and the two held branches.

## Files added/changed (Orchestrator-owned)

- `docs/ARCHITECTURE.md`, `docs/STATUS.md`, `docs/questions/013-orchestrator-domain-config.md`,
  this handoff. Merge commits for the branches above.

## How to verify

Run on `main` after `pnpm install --frozen-lockfile` (Node 24, pnpm 10.33.0):

- `pnpm lint` — passed.
- `pnpm typecheck` — 0 errors, 0 warnings, 0 hints (62 files).
- `pnpm test` — 26 tests across 4 files passed.
- Domain coverage: `pnpm exec vitest run --coverage --coverage.include="src/domain/**"` —
  100% lines, 99.21% branches, 100% statements/functions.
- `pnpm build` — 9 pages + crawler/feed files; only pre-existing non-fatal zod Rollup warnings.

## Public interfaces other agents can rely on

- `docs/ARCHITECTURE.md` is the living repository map.
- Merged contracts, domain, design, and site packages are now on `main` for Phase 2 work.

## Decisions made (and why)

- Held Data Layer and QA: both handoffs explicitly say "do not merge" pending dependency
  integration and a full gate run from outside `node_modules`. Deps are now on main, so both are
  ready for re-verification.
- Did not edit `src/config/site.ts` directly (Architect lane); routed via a question instead.

## Known gaps, TODOs, risks

- Data Layer and QA still need their own re-verification and handoff before merge.
- Security draft is merged but not signed off; Q003 (CSP) and Q004 (audit) remain open.
- Origin-dependent SEO output stays deferred until the domain is confirmed and set.

## `[NEEDS HUMAN]` items introduced

- Confirm `talaan.app` registration at a registrar.
- (Existing) hand-made asset, voice sentences, tagline, Search Console token, low-end phone benchmark.

## Requests to other roles

- Architect: action Q013 (set origin) and Q004 (dependency audit remediation).
- Data Layer: re-run full gate on main, add migration/XLSX tests, update handoff, request merge.
- QA: run full gate from a checkout outside `node_modules`, update handoff, request merge.