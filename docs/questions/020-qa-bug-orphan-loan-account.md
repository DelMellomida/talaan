# Question 020 — QA bug report for App UI

**Severity:** High. The browser can write a loan account without a loan model.

**Build:** App UI `75300fd`, replayed with integrated Phase 2 content and QA. Reproduced in desktop and 360px Chromium.

## Reproduce

1. In a fresh context, open Accounts.
2. Enter `QA Demo Loan`, select Loan, leave the opening balance at zero and choose Add account.

## Expected

The tracker creates a complete, linked loan or guides the user to the loan form before saving.

## Actual

The tracker reports “Account added.” but the account row does not render. Accounts can write the loan-kind record on its own, then its balance calculation throws because there is no associated loan model. An orphan could also block the dashboard balance view on reload.

## Options

1. Route loan creation through the Loans form and create its account and model together. Prevent a standalone Loan choice on Accounts and handle any already-existing orphan without crashing.
2. Require and save the full linked loan details on Accounts when Loan is selected.

## Recommendation

Use option 1 with an atomic repository operation. Keep the ordinary account form focused on its five supported account types. QA will add the sixth account and loan-payment regression against the completed Loans flow.
