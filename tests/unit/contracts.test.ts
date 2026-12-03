import { expect, it } from "vitest";
import {
  BACKUP_VERSION,
  ENCRYPTED_BACKUP_VERSION,
  LEGACY_WORKBOOK_SHEETS,
  TRANSACTION_CSV_COLUMNS,
} from "../../src/contracts/backup";

it("identifies the versioned backup and encrypted envelope", () => {
  expect(BACKUP_VERSION).toBe(1);
  expect(ENCRYPTED_BACKUP_VERSION).toBe(1);
});

it("preserves the agreed transaction fields and legacy workbook sheet names", () => {
  expect(TRANSACTION_CSV_COLUMNS).toEqual([
    "Date",
    "Description",
    "Category",
    "Type",
    "Account",
    "To Account",
    "Amount",
  ]);
  expect(LEGACY_WORKBOOK_SHEETS).toEqual([
    "Transactions",
    "Accounts",
    "Loans",
    "Budget",
  ]);
});
