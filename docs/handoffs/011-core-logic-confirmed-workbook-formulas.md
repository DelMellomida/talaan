# Handoff 011 — Core Logic — Confirmed workbook formulas

**Branch:** agent/core-logic

**Commit:** b63a697

**Date:** 2026-11-30

## What was done

- Implemented the confirmed calendar-month and twelve-month cash-flow calculations.
  Salary is income in the configured salary categories. Net cash flow subtracts
  expenses and debt payments from income. Savings rate divides cash flow by
  income and is blank when income is zero.
- Matched the source workbook's net worth history. January change is blank.
  The active month uses the full month-end cutoff, and future months stay empty.
- Added worked examples using synthetic fixtures and structural formula evidence
  in the Orchestrator's workbook parity note.

## Files added/changed

- `src/domain/cash-flow.ts`, `src/domain/history.ts`
- `tests/unit/domain/calculations.test.ts`

## How to verify

- `pnpm lint`, `pnpm typecheck`, and `pnpm test` passed under Node 24.
  Vitest passed 20 tests in four files.

## Public interfaces

- `netWorthHistory` keeps its original signature and now leaves January's change blank.
- Internal cash-flow helpers compute the confirmed fields. The public month/year
  contract requires an approved `movedToSavings` value before it can be implemented.

## Decisions made

- Calendar month grouping and full active month-end use the supplied formula evidence.

## Known gaps, TODOs, risks

- Pending Phase 1 product decisions cover moved-to-savings transfers, dated
  savings goals, custom budget period boundaries, and loan balances before the
  start date. Dashboard and public month/year summaries depend on those inputs.
- Domain coverage still needs measurement in a checkout outside `node_modules`.

## `[NEEDS HUMAN]` items

- The four outstanding rules in `docs/questions/011-orchestrator-workbook-parity.md`.

## Requests to other roles

- Orchestrator: route the four decisions and keep this checkpoint out of the merge
  gate until the domain contract is complete.
