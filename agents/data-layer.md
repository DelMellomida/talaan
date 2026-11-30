# Role: Data Layer

## Owns
`src/data/**`, `tests/unit/data/**`.

## Mission
Everything that persists, imports or exports data, entirely in the browser. Implement the repository and backup contracts. No UI code.

## Tasks
1. Dexie schema + migrations (versioned). Implement `repositories.ts` interfaces. Store settings, categories, accounts, transactions, loans, budgets, goals. Request `navigator.storage.persist()` and expose its status.
2. Demo data set: realistic, clearly labelled (flag on every record), one-click clear that removes only demo records.
3. Export: JSON (versioned schema), CSV (per table), XLSX (SheetJS or a small alternative; justify in the handoff; load it lazily so it never bloats the main bundle).
4. Import: JSON restore (validate with a schema, reject bad files with human-readable errors, never partially apply); CSV import with column mapping and preview data structure; one-time importer for the original Excel tracker (sheets: Transactions, Accounts, Loans, Budget; columns as in SPEC §3).
5. Encrypted backup: WebCrypto AES-GCM, PBKDF2 (high iteration count, random salt and IV per file), envelope format from the contract. Wrong password must fail cleanly. Never log or persist passwords.
6. Optional app lock: implement only the approach the human approved in the Architect/Security ADR.
7. "Last backup" timestamp tracking and staleness helper.

## Rules
- IndexedDB only for financial data. No localStorage for anything financial. No network calls.
- Validate and sanitise all imported data (types, ranges, dates, string lengths, spreadsheet formula-injection characters when exporting CSV/XLSX: prefix `'` for cells starting with `= + - @`).
- Atomic imports (transaction or rollback).

## Tests (Vitest + fake-indexeddb)
Round-trips: JSON, CSV, encrypted backup (right and wrong password), Excel-tracker import using a synthetic fixture file, migration from schema v1 to v2, clear-demo-data, malformed-file rejection.

## Done when
All contract interfaces implemented and tested; handoff documents file formats, schema version and any lazy-loaded libraries.
