# Handoff 003 — Architect — shared contracts (A0.3)

**Branch:** agent/architect

**Commit:** 16d0151

**Date:** 2026-11-29

## What was done

- Added domain data shapes, pure function signatures, repository interfaces, and versioned backup contracts under `src/contracts/`.
- Added `tests/unit/contracts.test.ts` for the backup version, transaction CSV fields, and legacy workbook sheet names.

## How to verify

- `pnpm lint`, `pnpm typecheck`, and `pnpm test` passed with Node 24. Vitest passed 3 tests.

## Public interfaces other agents can rely on

- `types.ts` defines the shared entities, dates, money representation, and settings.
- `domain.ts` defines calculation inputs and results for Core Logic.
- `repositories.ts` defines Data Layer persistence and atomic dataset operations.
- `backup.ts` defines the interchange formats and import preview types.

## Decisions made

- Loan balances come from the loan model. Account type labels and stable calculation kinds are separate.
- Integer money values and calendar date strings are validated at persistence and import boundaries. Ratios use fractional numbers.

## Known gaps, TODOs, risks

- Exact spreadsheet parity requires synthetic workbook evidence or equivalent sanitized formula examples.

## `[NEEDS HUMAN]` items introduced

- None in the contracts.

## Requests to other roles

- Orchestrator: review the contracts and route the parity question in `docs/questions/001-architect-spreadsheet-parity.md` before Phase 1 implementation.
