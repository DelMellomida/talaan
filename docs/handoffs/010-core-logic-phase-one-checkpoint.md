# Handoff 010 — Core Logic — Phase 1 checkpoint

**Branch:** agent/core-logic

**Commit:** a2dde47

**Date:** 2026-11-29

## What was done

- Implemented account postings, budget actuals, loan calculations, card
  utilization, net worth totals, and month-end history against the Phase 0
  contracts. Financial arithmetic uses exact integer minor units.
- Added synthetic worked examples, including the original known loan result
  and a month-by-month net worth invariant.

## Files added/changed

- `src/domain/`: `balances.ts`, `budget.ts`, `calendar.ts`, `history.ts`,
  `loans.ts`, and `money.ts`.
- `tests/unit/domain/calculations.test.ts` and the role-named parity question.

## How to verify

- `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, and `pnpm test`
  passed under Node 24. The suite passed 16 tests in four files.
- Measure the 95% domain line coverage target in a checkout outside a
  `node_modules` path. Vitest excludes those paths from coverage even
  when its test runner can discover the files. The temporary runner with
  matching Vitest and coverage provider versions produced no measurable lines
  in this worktree.

## Public interfaces

- `accountBalance` calculates an asset, credit card, or model-backed loan balance to an inclusive date.
- `cardUtilization` calculates owed divided by limit and warns strictly above 30%.
- `netWorthAt` totals assets and liabilities at an inclusive date.
- `netWorthHistory` rebuilds month-end balances, month-to-month change, and empty future months.
- `budgetActual` compares categorized expense totals to supplied budgets over an inclusive date range.
- `loanSchedule` builds each contractual amortization row.
- `loanSummary` returns PMT, payment count, remaining balance, principal paid ratio, contractual payoff date, and scheduled total interest.

## Decisions made

- The loan schedule builds from exact rational centavos. The display rounds to
  nearest centavo, half away from zero. Schedule payments are differences between
  rounded cumulative totals to preserve the full-term total; balances and principal
  reconcile to the centavo.
- Calendar math uses local date strings and clamps day-of-month for EDATE.

## Known gaps, TODOs, risks

- This checkpoint is not the final Phase 1 gate. `monthSummary`, `yearSummary`,
  `goalProgress`, and `dashboardSummary` are pending formula confirmation.
- Existing history uses contractual month-end cutoffs and treats a loan account
  without a model as invalid. Confirm historical prepayments, extra-principal dates,
  active-month cutoffs, and January comparisons before the final gate. The known
  loan example verifies PMT and remaining balance only.

## `[NEEDS HUMAN]` items

- Spreadsheet formulas and synthetic examples requested in
  `docs/questions/010-core-logic-spreadsheet-rules.md`.

## Requests to other roles

- Orchestrator: route the parity questions and rerun domain coverage from a checkout
  with a path outside `node_modules`.
