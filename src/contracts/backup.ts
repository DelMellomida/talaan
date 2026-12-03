import type {
  Account,
  BudgetLine,
  Instant,
  Loan,
  SavingsGoal,
  Settings,
  Transaction,
} from "./types";

export const BACKUP_VERSION = 1;
export const ENCRYPTED_BACKUP_VERSION = 1;

export interface BackupV1 {
  readonly format: "talaan-backup";
  readonly version: typeof BACKUP_VERSION;
  readonly exportedAt: Instant;
  readonly data: {
    readonly accounts: readonly Account[];
    readonly transactions: readonly Transaction[];
    readonly loans: readonly Loan[];
    readonly budgets: readonly BudgetLine[];
    readonly goals: readonly SavingsGoal[];
    readonly settings: Settings;
  };
}

/** Byte fields contain standard padded base64. Ciphertext includes the 128-bit GCM tag. */
export interface EncryptedBackupV1 {
  readonly format: "talaan-encrypted-backup";
  readonly version: typeof ENCRYPTED_BACKUP_VERSION;
  readonly kdf: {
    readonly algorithm: "PBKDF2";
    readonly hash: "SHA-256";
    readonly iterations: number;
    readonly salt: string;
  };
  readonly cipher: {
    readonly algorithm: "AES-GCM";
    readonly iv: string;
  };
  /** AES-256-GCM ciphertext of the UTF-8 JSON of a BackupV1. */
  readonly ciphertext: string;
}

/** Transaction CSV amounts are decimal major-unit text. Dates are YYYY-MM-DD. */
export const TRANSACTION_CSV_COLUMNS = [
  "Date",
  "Description",
  "Category",
  "Type",
  "Account",
  "To Account",
  "Amount",
] as const;

export type TransactionCsvColumn = (typeof TRANSACTION_CSV_COLUMNS)[number];
/** Each mapped value is a zero-based source-column index. */
export type TransactionCsvMapping = Readonly<
  Partial<Record<TransactionCsvColumn, number>>
>;

export const LEGACY_WORKBOOK_SHEETS = [
  "Transactions",
  "Accounts",
  "Loans",
  "Budget",
] as const;

export type LegacyWorkbookData = Pick<
  BackupV1["data"],
  "transactions" | "accounts" | "loans" | "budgets"
>;

export interface ImportIssue {
  /** One-based source row, when the issue concerns a row. */
  readonly row?: number;
  readonly field?: string;
  readonly message: string;
}

export interface ImportPreview<Row> {
  readonly rows: readonly Row[];
  readonly issues: readonly ImportIssue[];
  /** Informational findings that do not block import. */
  readonly warnings?: readonly ImportIssue[];
}
