# Handoff 016 — Data Layer — Phase 1

**Branch:** agent/data-layer   **Commit:** 1ac6b44   **Date:** 2026-11-30

## What was done

- Rebased onto main (which now has Dexie, ExcelJS, fake-indexeddb installed)
- Fixed test failures exposed by the new dependencies:
  - Migration test: corrected expected account count from 5 to 4 (demoData creates 4 accounts)
  - XLSX round-trip tests: resolved duplicate loan account IDs and duplicate budget category IDs in synthetic test fixtures
  - Type error: fixed `startDate` literal type for zero-rate loan test
- Fixed lint errors (unused imports in repository tests)
- Fixed astro.config.mjs merge conflict (restored proper Preact JSX factory config)
- All gate checks pass: lint, typecheck, test (47 tests)
- Build fails due to pre-existing Design System issue (`_design` page uses React incorrectly — not in Data Layer lane)

## Files added/changed (all inside my owned paths)

- `tests/unit/data/repository.test.ts` — fixed migration test expectations, removed unused imports
- `tests/unit/data/xlsx.test.ts` — fixed synthetic test data to avoid duplicate loan accounts and budget categories; added utility category for second budget
- `astro.config.mjs` — resolved merge conflict, restored esbuild JSX factory config for Preact

## How to verify

Commands run and results (lint / typecheck / test / e2e):
- `pnpm lint` — **PASS** (0 errors, 0 warnings)
- `pnpm typecheck` — **PASS** (0 errors, 0 warnings, 1 hint about scaffold test import — not in this lane)
- `pnpm test` — **PASS** (47 tests across 8 files, all passing)
- `pnpm build` — **FAIL** (Design System issue: `/_design` page throws `ReferenceError: h is not defined` — this is a Design System lane issue, not Data Layer)

## Public interfaces other agents can rely on

**TrackerRepository** (from `src/data/repository.ts`):
- `accounts: EntityRepository<Account>`
- `transactions: EntityRepository<Transaction>`
- `loans: EntityRepository<Loan>`
- `budgets: EntityRepository<BudgetLine>`
- `goals: EntityRepository<SavingsGoal>`
- `settings: SettingsRepository`
- `snapshot(): Promise<BackupV1["data"]>` — exports only non-demo records
- `restore(data): Promise<void>` — atomic replace after validation
- `importTransactions(transactions): Promise<void>` — atomic append with validation
- `importLegacyWorkbook(data): Promise<void>` — atomic append of legacy records
- `loadDemo(): Promise<void>` — inserts demo records with demo flags
- `clearDemo(): Promise<void>` — removes only demo records, preserves user data
- `clear(): Promise<void>` — removes all data, settings, backup status
- `getBackupStatus(): Promise<BackupStatus>` — returns `{ lastExportedAt: Instant | null }`
- `markBackupExported(at): Promise<void>` — updates last backup timestamp
- `isDemo(table, id): Promise<boolean>` — exposes demo flag without extending shared entities
- `close(): void` — closes IndexedDB connection

**Backup formats** (from `src/data/backup.ts`, `src/data/csv.ts`, `src/data/xlsx.ts`, `src/data/tables.ts`):
- **JSON**: `BackupV1` — versioned schema with format `"talaan-backup"`, version `1`, ISO timestamp, all tables + settings
- **CSV**: per-table export via `exportTableCsv()`, transaction CSV uses `TRANSACTION_CSV_COLUMNS` with formula-injection escaping (leading `'` prefix)
- **XLSX**: `exportBackupXlsx()` / `parseBackupXlsx()` — lazy-loaded ExcelJS, includes metadata sheet, Settings sheet with chunked JSON, all tables with escaping; `previewLegacyWorkbook()` imports original Excel tracker (sheets: Transactions, Accounts, Loans, Budget) with column mapping and skipped-notes warnings

**Encrypted backup** (from `src/data/backup.ts`):
- `encryptBackup(backup, passphrase): Promise<EncryptedBackupV1>` — AES-256-GCM, PBKDF2-SHA256 (600,000 iterations), random salt/IV per file, envelope format `EncryptedBackupV1`
- `decryptBackup(file, passphrase): Promise<BackupV1>` — validates KDF params (rejects iterations < 600,000 or > 2,000,000), fails cleanly on wrong password, never logs/persists passphrase

**Encrypted-field inventory** (for Security review):
- Only the backup `ciphertext` field is encrypted at rest (in export file)
- IndexedDB stores plaintext (no at-rest encryption in v1 per ADR)
- Passphrase never stored; derived key zeroed after use; plaintext buffer zeroed after encrypt/decrypt

**Persistence & staleness**:
- `requestPersistentStorage(): Promise<PersistenceStatus>` — calls `navigator.storage.persist()`
- `isBackupStale(lastExportedAt, now, afterDays): boolean` — checks if backup older than N days

## Decisions made (and why)

- **Migration test count fix**: demoData creates exactly 4 accounts (cash, savings, credit-card, loan); test was incorrectly expecting 5
- **XLSX synthetic fixtures**: Each loan must have a unique `accountId` (enforced by validation); each budget must have a unique `categoryId`; fixed by adding dedicated loan account and utility expense category
- **Lazy ExcelJS**: `exceljs` imported dynamically in `xlsx.ts` so it never bloats main bundle
- **Formula injection protection**: CSV/XLSX exports prefix cells starting with `= + - @` or whitespace with `'`
- **Atomic operations**: All imports/restores use Dexie transactions with full validation before commit
- **Demo data isolation**: Demo records flagged with `demo: true`, excluded from `snapshot()` exports, cleared separately via `clearDemo()`

## Known gaps, TODOs, risks

- **Build fails** due to Design System's `_design` page (`ReferenceError: h is not defined`) — this is a Design System lane issue; Data Layer code compiles and tests pass
- **No at-rest encryption** in IndexedDB for v1 (per ADR decision); only encrypted export files
- **Passphrase KDF floor**: 600,000 iterations (configurable via `BACKUP_PBKDF2_ITERATIONS`); Security should review if this is sufficient for current hardware
- **Tab coordination**: Not implemented — multiple tabs could cause concurrent IndexedDB writes; Security should review if this needs handling

## `[NEEDS HUMAN]` items introduced

- None introduced in this handoff

## Requests to other roles

- **Security**: Review encrypted-field inventory (only backup ciphertext encrypted at rest; IndexedDB is plaintext), tab coordination for concurrent IndexedDB access, passphrase KDF iteration floor (600k PBKDF2-SHA256 — confirm sufficient)
- **Architect**: Fix Design System build failure (`/_design` page React/JSX issue) — not in Data Layer lane
- **QA**: Consider adding e2e test for encrypted backup round-trip (wrong password rejection) and legacy workbook import