# Handoff 012 — Core Logic — Phase 1

**Branch:** agent/core-logic

**Commit:** 6412c3f

**Date:** 2026-11-30

## What was done

- Implemented all eleven functions in the DomainFunctions contract using
  integer-centavo arithmetic and timezone-free calendar dates.
- Applied the sanitized workbook formulas and the approved app rules for
  total transfers, goal contributions, budget dates, and historical loans.
- Added synthetic worked examples, boundary tests, and a month-end net worth
  reconciliation invariant.

## Files added/changed

- `src/domain/` contains the finance functions and their internal date and money helpers.
- `tests/unit/domain/calculations.test.ts` contains the worked examples and edge cases.

## How to verify

- `pnpm lint`, `pnpm typecheck`, and `pnpm test` passed under Node 24.
  Vitest passed 26 tests across four files.
- Measure line coverage from a checkout outside `node_modules`. Vitest excludes
  source code inside that directory from V8 coverage.

## Public interfaces other agents can rely on

Use `domainFunctions` from `src/domain/index.ts`, checked against the Architect's
`DomainFunctions` contract.

- `accountBalance` returns an inclusive date balance for any account.
- `loanSchedule` returns contractual amortization rows.
- `loanSummary` returns payment, balance, payoff date, paid ratio, and lifetime interest.
- `budgetActual` compares expense categories with their budgets over an inclusive date range.
- `monthSummary` computes salary, cash flow, savings rate, and total transfers in one calendar month.
- `yearSummary` returns twelve calendar-month summaries in order.
- `netWorthAt` sums assets, liabilities, and net worth at an inclusive date.
- `netWorthHistory` rebuilds twelve month-end snapshots and their month-over-month changes.
- `goalProgress` computes the remaining amount, saved fraction, and dated contribution.
- `cardUtilization` divides owed by limit and warns strictly above 30%.
- `dashboardSummary` combines as-of-today holdings with calendar-month cash flow and the selected budget period.

## Decisions made

- Financial amounts are exact centavos until the output boundary. Loan results
  round half away from zero, and required goal contributions round up to a whole centavo.
- Net worth history leaves January's change and future snapshots blank. It uses
  full month-end for the active month. A loan uses its opening balance before its
  start date and modeled balance beginning on that date.
- The dashboard keeps current card and net worth totals fixed while the user
  changes the month. Cash flow uses the selected calendar month. The budget
  uses the selected period start day, clamped in short months.
- `totalTransfers` sums every Transfer transaction in the selected calendar
  month. The approved UI label is “Total transfers”.

## Known gaps, TODOs, risks

- The disposable coverage check ran from an excluded path and returned no
  data. The Orchestrator is verifying the required 95% line coverage from a
  separate checkout.
- The branch typecheck reports one pre-existing scaffold JavaScript type hint
  and zero errors or warnings.

## `[NEEDS HUMAN]` items

- None introduced. The workbook confirmations are recorded by the Orchestrator.

## Requests to other roles

- App UI: use the `totalTransfers` contract field with the approved label.
- Orchestrator: verify domain line coverage before merging.
