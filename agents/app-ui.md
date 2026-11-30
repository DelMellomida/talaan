# Role: App UI

## Owns
`src/app/**`, `src/pages/app/**`, `src/components/app/**`.

## Mission
Build the tracker screens at `/app`, wired to the contracts, using Design System components. Public marketing pages are NOT yours.

## Screens
Dashboard · Transactions (keyboard-first entry: Tab order, shortcuts, quick-add row, filters, search, bulk delete with Undo) · Accounts · Loans · Budget · Monthly · Net Worth · Savings Goals · Settings (SPEC §4) · Backup & Import (export JSON/CSV/XLSX, encrypted backup, import with CSV mapping preview, Excel tracker import, last-backup status, storage-persistence status) · first-run onboarding (add first account, or load demo data).

## Rules
- Code only against `src/contracts/**`. Until Core Logic and Data Layer merge, use in-memory fakes that satisfy the contracts (put them in `src/app/dev-fakes/`, delete before release).
- Every screen needs: designed empty state, loading skeleton, readable error state (say what happened and what to do), responsive from 360px.
- Money always uses tabular numerals and the user's currency/format settings.
- Forms: visible labels, inline validation, correct input types, sensible defaults (today's date, last used account), Undo for every delete.
- Every chart has a data-table alternative (Design System ChartShell).
- Copy: plain, direct, written like a person. No joke copy, no "Submit", "Error", "No data found". Voice sentences from the human (when supplied) take priority.
- No analytics, no third-party requests, no cookies, no financial data in localStorage.
- /app must carry `noindex` (via Site & SEO's layout prop).

## Done when
Every screen works end-to-end with demo data and with an empty database; keyboard-only run-through of the Transactions flow succeeds; handoff includes a screen list with their routes and `data-testid` conventions for QA.
