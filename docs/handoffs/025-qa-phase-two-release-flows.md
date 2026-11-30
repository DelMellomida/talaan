# Handoff 025 — QA — Phase 2 release flows

**Branch:** `agent/qa`  
**Date:** 2026-11-30

## What was done

- Rebased the first QA tracker slice onto the integrated app.
- Verified creation of a linked Loan account and a debt payment that lowers the remaining balance from ₱1,200 to ₱1,100 on both Loans and Accounts.
- Verified JSON, Excel and encrypted backup restoration after clearing browser records using the tracker UI. The encrypted test rejects an incorrect password before restoring with the correct one.
- Verified custom CSV column mapping, preview and import. Verified a grocery expense changes a budget from OK to Over using exact amounts.

## Files added or changed

- `tests/e2e/tracker-loans.spec.ts`, `tests/e2e/tracker-backup.spec.ts`, and `tests/e2e/tracker-budget.spec.ts`
- `tests/e2e/helpers/tracker.ts` and `tests/e2e/tracker-transactions.spec.ts`

## How to verify

- Astro static build produced 24 pages. ESLint and Astro check passed. Vitest passed all 60 tests.
- Playwright passed all 168 tests on desktop Chromium and a 360px viewport, including the route-by-route third-party request and light/dark axe checks. The test runs used the integrated App UI commit `9a54ddb`.
- Run lint, typecheck, build, unit tests and Playwright again on the final merge candidate.

## Public interfaces other agents can rely on

- `tests/e2e/helpers/tracker.ts` contains shared UI helpers for creating accounts and recording transactions using the Phase 2 fixture date.

## Decisions made

- The loan test uses a zero-interest loan so the expected monthly payment and post-payment balance can be asserted directly. Domain unit tests cover amortization with interest.
- Backups always come from the browser download. Fresh Playwright contexts and fabricated records keep the clear-and-restore checks isolated.

## Known gaps, TODOs, risks

- The extra QA role checks for Monthly and Net Worth year selection, goal and settings workflows, and the original workbook import still need browser coverage.
- The above browser results use ordinary Astro preview. Enforcing CSP and deployed Cloudflare checks are tracked separately.
- Lighthouse, manual accessibility and the final production gates remain Phase 3 work.

## `[NEEDS HUMAN]` items introduced

- None.

## Requests to other roles

- Orchestrator should integrate the tracker coverage after repeat checks on the candidate. Assess the earlier orphan loan question against the linked account path now covered by the QA test.
