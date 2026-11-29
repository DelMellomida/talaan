# Handoff 005 — Data Layer — Phase 1 checkpoint

**Branch:** agent/data-layer

**Date:** 2026-11-29

**Merge status:** Unmergeable checkpoint. Dependency integration and full verification remain open.

## What was done

- Drafted Dexie v1 and v2 stores, atomic CRUD/restore/import, demo labels and removal, storage persistence, and last-backup status.
- Implemented strict versioned JSON validation, per-table CSV export, mapped transaction CSV preview, and AES-256-GCM backup encryption with random salt and IV. Encrypted export and import both require at least 15 characters, and new files use PBKDF2-HMAC-SHA-256 with 600,000 iterations. Imports accept 600,000 through 2,000,000 and reject unsupported work factors before deriving a key.
- Drafted lazy XLSX backup/restore and a canonical four-sheet workbook import preview. The original workbook layout has not been verified.

## Files added

- `src/data/{backup,csv,defaults,repository,tables,validation,xlsx}.ts`
- `tests/unit/data/{backup,csv}.test.ts`
- `docs/questions/{001-data-layer-dependencies,002-data-layer-legacy-layout,003-data-layer-tab-coordination}.md`

## How to verify

- `pnpm lint` passed.
- `pnpm test` passed with 10 tests across 5 files, including CSV, JSON, encrypted restore, wrong passphrase, minimum length and lower work-factor rejection.
- `pnpm typecheck` fails because the branch does not have the required Dexie and ExcelJS dependencies. Rerun after the Architect dependency change. Add and run fake-indexeddb migration and repository tests and synthetic XLSX round-trips before merge.

## Public interfaces and format choices

- `createTrackerRepository()` implements `TrackerRepository`; its Data Layer extension exposes `isDemo(table, id)` and `close()`. Personal backups omit demo records. The repository rejects personal records referencing demo accounts so demo cleanup can preserve personal records and referential integrity.
- JSON and XLSX preserve contract IDs and settings. Mapped transaction CSV import creates new IDs. The transaction CSV helper follows the seven shared columns; the generic per-table exporter includes ID on the Transactions table. CSV and XLSX text that could be interpreted as a formula gets escaped.
- XLSX is lazy-loaded and uses local bytes only. ExcelJS is proposed for its shared browser reader and writer. Browser integration and package audit remain to be verified.

## Proposed ADR 005 encrypted storage inventory

This is the app-lock design inventory, pending Security review. Phase 1 does not enable database encryption. Once enabled and migration confirmed, each financial record in the active IndexedDB stores has only an opaque ID, schema version, IV and authenticated ciphertext. No finance-field indexes. Preserve relationship IDs inside ciphertext, including the account and category IDs used as references. Types and meanings encoded by a storage key should be avoided by using opaque IDs.

| Store | Fields inside ciphertext |
|---|---|
| Accounts | `name`, `kind`, `accountTypeId`, `openingBalance`, `creditLimit`, `dueDay`, demo marker |
| Transactions | `date`, `description`, `accountId`, `type`, `amount`, `categoryId`, `toAccountId`, demo marker |
| Loans | `accountId`, `principal`, `annualRate`, `termMonths`, `startDate`, `paymentsMadeBeforeTracking`, `extraPrincipalPaid`, demo marker |
| Budgets | `categoryId`, `monthlyAmount`, demo marker |
| Goals | `name`, `targetAmount`, `targetDate`, `linkedAccountId`, demo marker |
| Settings | `currencyCode`, `currencySymbol`, `numberLocale`, `dateFormat`, `budgetPeriodStartDay`, `payCycleDays`, `categories` including IDs, labels, kinds and archived flags, `salaryCategoryIds`, `accountTypes` including IDs, labels and kinds, `dashboardWidgets` including IDs and visibility, `theme`, `accentColor` |
| Backup status | `lastExportedAt` |

Pre-unlock storage keeps only the readable lock-enabled flag and idle timeout, plus cryptographic and nonfinancial coordination metadata: salt, work factor, key-check envelope, migration stage, active-store identifier, and epoch. Use Web Locks for migration serialization, durable IndexedDB epoch fencing for guarded access and writes, and BroadcastChannel for tab invalidation. The design and safe resume behavior are subject to Security review. See question 003.

## Known gaps, TODOs, risks

- Integrate the Architect dependency change before finishing repository and workbook tests. The current branch should not merge.
- Verify original workbook parity against a synthetic replica or sanitized layout. Canonical headers currently cover SPEC fields only.
- The app lock implementation is deferred until the core app works and the review gate is met. Security must verify that backup password length and KDF floor match the approved lock settings and review tab coordination and the encrypted-field inventory.

## `[NEEDS HUMAN]` items

- Synthetic workbook or sanitized headers, formulas and examples for original-tracker parity.
- Low-end phone unlock benchmark with device, browser and timings when the lock is implemented.
