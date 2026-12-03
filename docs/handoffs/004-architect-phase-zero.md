# Handoff 004 — Architect — Phase 0 foundation complete

**Branch:** agent/architect

**Commit:** b6f11a9

**Date:** 2026-11-29

## What was done

- A0.1: created the static Astro and Preact scaffold, strict TypeScript and pnpm tooling, single Playwright smoke test, and CI skeleton.
- A0.2: proposed the five Phase 0 ADRs for human review.
- A0.3: created shared domain, repository, and versioned backup contracts.
- A0.4: centralized site identity, public navigation, and the tracker route in `src/config/site.ts`.

## Files and ownership map

- The repository root contains project and tooling configuration. `.github/workflows/ci.yml` runs the approved Phase 0 steps. The test harness and workflow transfer to QA in Phase 1.
- `src/contracts/` contains framework-independent interfaces. `src/config/site.ts` supplies site-wide identity and routes.
- Future owners implement calculations in `src/domain/`, storage and import/export in `src/data/`, reusable UI in `src/components/ui/` and `src/styles/`, public pages under `src/pages/`, and tracker screens under `src/app/` and `src/pages/app/`.
- `docs/adr/` contains decisions, `docs/handoffs/` contains milestone records, and `docs/questions/` contains requests routed through the Orchestrator.

## How to verify

Node 24.14.1 and pnpm 10.33.0 were used for local verification.

- `pnpm install --frozen-lockfile` passed at A0.1. Dependencies and lockfile stayed unchanged afterward.
- `pnpm build` passed in static mode with zero pages. Public page implementation starts in Phase 1.
- `pnpm lint` passed.
- `pnpm typecheck` passed with 15 files checked, zero errors, warnings, and hints.
- `pnpm test` passed with 4 tests across 3 files.
- `pnpm e2e` passed with 1 Chromium smoke test after installing Chromium.
- Prettier passed for the scaffold and later TypeScript files.

## Public interfaces other agents can rely on

- `src/contracts/types.ts` and `domain.ts` define entities and calculations, with integer minor units and explicit date inputs.
- `src/contracts/repositories.ts` and `backup.ts` define atomic persistence operations and versioned file formats.
- `src/config/site.ts` exports the public navigation, app route, and human-supplied identity fields.

## Decisions made

- The scaffold uses Preact and opts out of Astro telemetry in development and build scripts.
- Cloudflare Workers Static Assets is proposed for script-free deployment.
- IndexedDB app-lock encryption is only a proposal and requires separate review before implementation.

## Known gaps, TODOs, risks

- The build warns about the absent pages directory and transitive Rollup annotations. pnpm reports skipped optional dependency install scripts. The local checks passed.
- CI workflow syntax and the build steps were exercised locally. The hosted workflow has not been run from this local branch.
- QA owns the axe and Lighthouse harness in Phase 1. Cloudflare deployment, DNS, live headers, and SEO are later phases.
- Spreadsheet parity remains open in `docs/questions/001-architect-spreadsheet-parity.md`. The ownership question about an architecture document is recorded in `docs/questions/002-architect-architecture-map.md`.

## `[NEEDS HUMAN]` items

- Site config preserves the production origin and final tagline as explicit placeholders. The hand-made asset, voice sentences, and Search Console token remain in the existing release register.
- All five ADRs are awaiting human approval before merge.

## Requests to other roles

- Orchestrator: independently verify the gate, review contracts, collect ADR approval, and route the workbook and architecture-map questions.
- Data Layer: document exactly which tables and fields will be encrypted. Keep the lock flag and idle timeout readable before unlock. Choose and document the multi-tab coordination mechanism.
- Data Layer and Security: apply the app lock's minimum passphrase length and PBKDF2 work-factor floor to encrypted backups. Security verifies both requirements and reviews Data Layer's multi-tab mechanism.
