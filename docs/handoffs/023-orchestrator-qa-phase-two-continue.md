# Handoff 023 — Orchestrator to QA: Continue Phase 2 E2E Specs

**Date:** 2026-11-30
**From:** Orchestrator
**To:** QA
**Branch:** `agent/qa`
**Prerequisites:** App UI screens must be merged before e2e specs can run against real UI. Architect dependency audit fix (Q022) and Security+Architect CSP ADR (Q023) must be resolved before merge.

## Current State

Branch `agent/qa` has e2e specs for the first three tracker screens:
- `tracker-onboarding.spec.ts` — demo data load, persist across reload, clear demo
- `tracker-accounts.spec.ts` — account CRUD, opening balances, credit card fields
- `tracker-transactions.spec.ts` — keyboard-first entry, all four types, category/account selection

Fixtures and helpers in place:
- `tests/e2e/fixtures/app-scenario.ts` — demo data scenario with fixed time
- `tests/e2e/helpers/tracker.ts` — page object helpers for tracker interactions

All 90 existing e2e tests pass (scaffold, network, a11y).

## Next E2E Specs (as App UI screens land)

| Screen | Spec File | Key Flows (SPEC §9) |
|--------|-----------|---------------------|
| Loans | `tracker-loans.spec.ts` | Add loan; verify PMT calculation; loan payment lowers balance; extra principal; payoff date; % paid |
| Budget | `tracker-budget.spec.ts` | Set monthly budget per category; actuals from Expense transactions; remaining/% used/Over/OK; custom period start day |
| Monthly Summary | `tracker-monthly.spec.ts` | 12-month view for chosen year; salary/income/expenses/debt payments/net cash flow/savings rate; chart + data table |
| Net Worth | `tracker-net-worth.spec.ts` | Month-end balances rebuilt from transactions; totals; MoM change; chart; future months empty; January change blank |
| Savings Goals | `tracker-goals.spec.ts` | Create goal (target amount/date, linked account); progress %; remaining; required monthly amount; dated goal round-up |
| Settings | `tracker-settings.spec.ts` | Currency/format; budget period start day; category add/edit/archive; account types; dashboard widgets; theme; accent colour WCAG AA |
| Backup/Import | `tracker-backup.spec.ts` | Export→import round-trip (JSON, CSV, XLSX); encrypted backup round-trip; CSV mapping preview; Excel tracker import; clear demo data |

## Required SPEC §9 Flows (Quality Gates)

Per SPEC §9, e2e must cover:
1. Add account
2. Add each transaction type (Income, Expense, Transfer, Debt Payment)
3. Loan payment lowers balance
4. Export→import round-trip
5. Encrypted backup round-trip
6. Zero network requests to third-party domains (already covered in `network.spec.ts`)

## Test Data Fixtures

Use `tests/e2e/fixtures/app-scenario.ts` for demo data. The `APP_SCENARIO` provides:
- Fixed time: `2025-06-15T12:00:00+08:00` (Asia/Manila)
- Demo accounts, transactions, loans, budgets, goals
- One-click clear via UI (tested in onboarding spec)

For new specs, extend fixtures as needed but keep the fixed-time approach for determinism.

## Accessibility & Performance Gates

- Run `pnpm a11y` (axe) against each new screen route — zero violations
- Run `pnpm lighthouse` against public pages — ≥95 on all categories
- Structured data validation (already in CI)

## Definition of Done per Spec

1. Spec file created in `tests/e2e/tracker-<screen>.spec.ts`
2. Uses page object helpers from `tests/e2e/helpers/tracker.ts`
3. Tests run against real UI (not mocked) — `page.goto("/app/<screen>/")`
4. Covers SPEC §9 flows for that screen
5. Passes on `agent/app-ui` branch (coordinate with App UI)
6. No flaky selectors — use accessible names/roles + stable test IDs where needed

## Coordination with App UI

- App UI will hand off each screen via `docs/handoffs/NNN-app-ui-<screen>.md`
- QA writes spec after screen is implemented and merged to `agent/app-ui`
- Run specs against `agent/app-ui` branch before both merge to main
- Orchestrator merges in order: App UI screen → QA spec → next screen

## Open Questions

- Legacy category handling (Q004) — import preview should surface unmatched categories
- CSP/build integration (Q023) — may affect inline script/style in tests; verify after ADR approval

## Next Steps

1. Wait for App UI to land Loans screen on `agent/app-ui`
2. Write `tracker-loans.spec.ts` covering loan flows
3. Run against `agent/app-ui` branch, verify green
4. Hand off via `docs/handoffs/NNN-qa-tracker-loans.md`
5. Repeat for each subsequent screen
6. Merge blocked on Q022 and Q023 resolution — coordinate with Orchestrator