# Handoff 001 — Architect — scaffold (A0.1)

**Branch:** agent/architect  
**Commit:** 7c23c19  
**Date:** 2026-11-29

## What was done

- Wired Astro static output, Preact integration, strict TypeScript, pnpm, ESLint, Prettier, and Vitest.
- Added the Phase 0 Playwright config and a single Chromium smoke test.
- Added CI for frozen install, lint, typecheck, unit tests, and build.

## Files added or changed

- Project manifests and tool configurations at the repository root.
- `.github/workflows/ci.yml`, `tests/unit/scaffold.test.ts`, and `tests/e2e/scaffold.spec.ts`.

## How to verify

- With Node 24 and pnpm 10.33.0, `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm lint`, `pnpm typecheck`, and `pnpm test` passed.
- `pnpm exec playwright install chromium` followed by `pnpm e2e` passed.
- Prettier passed for the scaffold files.

## Public interfaces other agents can rely on

- `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm format`, `pnpm typecheck`, `pnpm test`, and `pnpm e2e`.
- Vitest discovers `tests/unit/**/*.test.ts`. Playwright discovers tests under `tests/e2e/`.

## Decisions made

- Astro builds to `dist/` in static mode. Build, dev, type-check, and unit-test scripts disable Astro telemetry.
- The smoke test checks local HTML in Chromium because the public pages are a Phase 1 deliverable.

## Known gaps and risks

- Astro currently builds zero pages and warns that `src/pages` is missing. Rollup warns about annotations in the transitive Zod dependency. Neither warning fails the build.
- pnpm keeps optional dependency install scripts disabled. The frozen install and all local checks passed with that policy.
- QA takes ownership of the test harness and workflow in Phase 1, including the axe and Lighthouse commands.

## `[NEEDS HUMAN]` items introduced

- None.

## Requests to other roles

- None for A0.1.
