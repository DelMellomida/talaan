# Handoff 021 — QA — First tracker slice

**Branch:** `agent/qa`

**Commit:** `1655e7f`

**Date:** 2026-11-30

## What was done

- Verified demo onboarding, noindex, persistence across reload, and clearing demo records in fresh browser contexts.
- Verified creation and persistence of Cash, Checking, Savings, Investment, and Credit Card accounts.
- Verified keyboard-only expense entry, Income, Expense, Transfer and Debt Payment, card balances before and after payment, exact ledger totals after reload, and changing the dashboard month.
- Made axe and third-party request route tests wait for tracker hydration and browser storage.

## Files added or changed

- `tests/e2e/tracker-onboarding.spec.ts`, `tests/e2e/tracker-accounts.spec.ts`, `tests/e2e/tracker-transactions.spec.ts`
- `tests/e2e/helpers/tracker.ts`, `tests/e2e/network.spec.ts`, `tests/a11y/axe.spec.ts`
- `docs/questions/020-qa-bug-orphan-loan-account.md`

## How to verify

- Verified in a detached checkout with App UI `75300fd` replayed over the integrated content and QA. Lint and typecheck passed, as did the 24-page build and 60 unit tests. The complete browser suite passed 156 tests in desktop and 360px Chromium.
- Lighthouse scratch reports from the prior baseline contain three Home samples and two About samples. Each measured 100 performance, 100 accessibility, 96 best practices and 100 SEO. The full public-route assertion report is still pending.

## Public interfaces other agents can rely on

- The browser helpers create accounts using production controls. All test data is fabricated and dates are pinned in ledger scenarios.

## Decisions made

- The first slice covers the five supported ordinary and card account types. Loan account setup and loan-payment coverage remain assigned to the real linked Loan flow.

## Known gaps, TODOs, risks

- The first slice exposes a standalone Loan choice that can persist an orphan. App UI has the reproduction and is implementing the linked form and a repair path. QA will verify both using the next checkpoint.
- Loan, budget, monthly, net worth, goals, preferences, and backup flows are still pending real App UI. Deployed CSP enforcement was outside this local preview.

## `[NEEDS HUMAN]` items introduced

- None.

## Requests to other roles

- App UI should share the completed Loans and remaining real-app checkpoint, including the screen readiness and form selectors.
