# Handoff 019 — App UI — First tracker flow

**Branch:** agent/app-ui  
**Date:** 2026-11-30

## What was done

- Added ten static noindex app routes and a client-only tracker island.
- Wired the dashboard, account form, transaction form, and demo controls to the persisted repository and domain calculations.
- Added form validation, account and transaction editing, Undo for deletions, and keyboard transaction entry.

## Files added/changed

- `src/app/` contains browser data integration, date and money presentation, and route definitions.
- `src/components/app/` contains the app shell, dashboard, account and transaction screens, and shared form controls.
- `src/pages/app/` contains the dashboard and statically generated screen routes.

## How to verify

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (49 tests), and `pnpm build` passed.
- Local Chromium at 360 px verified noindex, load/clear demo, account creation, a synthetic expense saved with Ctrl+Enter, persistence after reload, exact dashboard amounts, no page overflow, and zero third-party requests.

## Public interfaces other agents can rely on

- Dashboard: `/app/`; `load-demo`, `clear-demo`, `selected-month`, `dashboard-assets`, `dashboard-liabilities`, `dashboard-net-worth`, `dashboard-income`, `dashboard-expenses`, `dashboard-debt-payments`, `dashboard-net-cash-flow`, `dashboard-total-transfers`.
- Accounts: `/app/accounts/`; `account-form`, `account-name`, `account-type`, `account-opening-balance`, `account-credit-limit`, `account-due-day`, `save-account`, `account-row-name`, `account-balance`.
- Transactions: `/app/transactions/`; `transaction-form`, `transaction-date`, `transaction-description`, `transaction-type`, `transaction-account`, `transaction-to-account`, `transaction-category`, `transaction-amount`, `save-transaction`, `transaction-row-description`.

## Decisions made

- The app uses the existing public layout's noindex setting and its own tracker navigation.
- Each form converts money input directly to integer centavos. Demo records remain separately labeled and excluded from backups.

## Known gaps, TODOs, risks

- This is a checkpoint. Loan, Budget, Monthly, Net Worth, Goals, Settings, and Backup screens are still in progress.
- Browser verification used a local Astro preview. Cloudflare CSP proof remains under ADR 006.

## `[NEEDS HUMAN]` items

- None introduced.

## Requests to other roles

- QA: build browser tests against the account, keyboard transaction, noindex, and dashboard interfaces above.
