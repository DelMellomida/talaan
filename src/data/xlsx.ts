import type { Row, Worksheet } from "exceljs";
import {
  BACKUP_VERSION,
  LEGACY_WORKBOOK_SHEETS,
  type TransactionCsvColumn,
  type BackupV1,
  type ImportIssue,
  type ImportPreview,
  type LegacyWorkbookData,
} from "../contracts/backup";
import type {
  Account,
  AccountType,
  BudgetLine,
  Loan,
  Settings,
  Transaction,
} from "../contracts/types";
import { makeBackup } from "./backup";
import {
  escapeSpreadsheetText,
  parseTransactionCells,
  unescapeSpreadsheetText,
} from "./csv";
import {
  accountSheet,
  budgetSheet,
  loanSheet,
  sheets,
  tableRows,
} from "./tables";
import { assertBackup, assertData } from "./validation";

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_ROWS_PER_SHEET = 100_001;
const CHUNK_CHARACTERS = 8000;
const LEGACY_HEADER_ROW = 4;
const LEGACY_BUDGET_TOTAL_ROW = 30;
const LEGACY_TRANSACTION_HEADERS = {
  Date: "Date",
  Description: "Description",
  Category: "Category",
  Type: "Type",
  Account: "Account (from)",
  "To Account": "To Account",
  Amount: "Amount (₱)",
} satisfies Record<TransactionCsvColumn, string>;
const LEGACY_ACCOUNT_HEADERS = {
  Name: "Account Name",
  "Opening Balance": "Opening Balance (₱)",
  "Credit Limit": "Credit Limit (₱)",
  "Due Day": "Due Day of Month",
} as const;
const LEGACY_LOAN_HEADERS = {
  Account: "Loan Name",
  Principal: "Original Principal (₱)",
  "Annual Rate": "Annual Interest Rate",
  "Term (Months)": "Term (months)",
  "Start Date": "Start Date",
  "Prior Payments": "Payments Made Before Tracking",
  "Extra Principal": "Extra Principal Paid (₱)",
} as const;
const LEGACY_BUDGET_HEADERS = {
  Category: "Expense Category",
  "Monthly Amount": "Monthly Budget (₱)",
} as const;

type RowOptions = {
  readonly escaped?: boolean;
  readonly headerRow?: number;
  readonly skipRow?: number;
};

async function loadWorkbook(file: ArrayBuffer) {
  if (file.byteLength === 0 || file.byteLength > MAX_FILE_BYTES)
    throw new Error("Choose an XLSX file of 20 MB or less.");
  const library = await import("exceljs");
  const workbook = new library.Workbook();
  try {
    await workbook.xlsx.load(file);
  } catch {
    throw new Error("This file could not be opened as an XLSX workbook.");
  }
  return workbook;
}

export async function exportBackupXlsx(backup: BackupV1): Promise<Uint8Array> {
  assertBackup(backup);
  const library = await import("exceljs");
  const workbook = new library.Workbook();
  const metadata = workbook.addWorksheet("Talaan");
  metadata.addRow(["Format", "Version", "Exported At"]);
  metadata.addRow([backup.format, String(backup.version), backup.exportedAt]);
  for (const name of Object.keys(sheets) as (keyof typeof sheets)[]) {
    const worksheet = workbook.addWorksheet(sheets[name].title);
    worksheet.addRows(
      tableRows(name, backup.data).map((row) => row.map(escapeSpreadsheetText)),
    );
  }
  const worksheet = workbook.addWorksheet("Settings");
  worksheet.addRow(["JSON"]);
  const settings = JSON.stringify(backup.data.settings);
  for (let offset = 0; offset < settings.length;) {
    let end = Math.min(settings.length, offset + CHUNK_CHARACTERS);
    const tail = settings.charCodeAt(end - 1);
    if (end < settings.length && tail >= 0xd800 && tail <= 0xdbff) end--;
    worksheet.addRow([escapeSpreadsheetText(settings.slice(offset, end))]);
    offset = end;
  }
  return new Uint8Array(await workbook.xlsx.writeBuffer());
}

function readCell(row: Row, index: number): string {
  const value = row.getCell(index).value;
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  if (value instanceof Date && Number.isFinite(value.getTime()))
    return value.toISOString().slice(0, 10);
  throw new Error(
    "Replace formulas and other non-data cells with their values before importing.",
  );
}

function requireSheet(
  workbook: Awaited<ReturnType<typeof loadWorkbook>>,
  name: string,
): Worksheet {
  const sheet = workbook.getWorksheet(name);
  if (sheet === undefined)
    throw new Error(`Workbook is missing the ${name} sheet.`);
  if (sheet.rowCount > MAX_ROWS_PER_SHEET || sheet.columnCount > 100)
    throw new Error(`${name} exceeds the supported sheet size.`);
  return sheet;
}

function readRows<T>(
  sheet: Worksheet,
  headers: readonly string[],
  parse: (get: (header: string) => string) => T,
  issues: ImportIssue[],
  { escaped = false, headerRow = 1, skipRow }: RowOptions = {},
): T[] {
  const first = sheet.getRow(headerRow);
  const positions = new Map<string, number>();
  for (let index = 1; index <= first.cellCount; index++) {
    const text = readCell(first, index).trim().toLowerCase();
    if (positions.has(text) && text !== "")
      throw new Error(`${sheet.name}: duplicate header.`);
    positions.set(text, index);
  }
  const inputPositions = headers.map((header) => {
    const position = positions.get(header.toLowerCase());
    if (position === undefined)
      throw new Error(`${sheet.name}: missing ${header} header.`);
    return position;
  });
  const rows: T[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber <= headerRow || rowNumber === skipRow) return;
    if (
      !inputPositions.some((position) => {
        const value = row.getCell(position).value;
        return value !== null && value !== undefined && value !== "";
      })
    )
      return;
    try {
      rows.push(
        parse((header) => {
          const index = positions.get(header.toLowerCase());
          if (index === undefined) return "";
          const text = readCell(row, index);
          return escaped ? unescapeSpreadsheetText(text) : text;
        }),
      );
    } catch (error) {
      issues.push({
        row: rowNumber,
        field: sheet.name,
        message: (error as Error).message,
      });
    }
  });
  return rows;
}

export async function parseBackupXlsx(file: ArrayBuffer): Promise<BackupV1> {
  const workbook = await loadWorkbook(file);
  const metadata = requireSheet(workbook, "Talaan").getRow(2);
  if (
    readCell(metadata, 1) !== "talaan-backup" ||
    readCell(metadata, 2) !== String(BACKUP_VERSION)
  ) {
    throw new Error("This XLSX backup format or version is not supported.");
  }
  const issues: ImportIssue[] = [];
  const read = <T>(sheet: {
    title: string;
    headers: readonly string[];
    row: (get: (header: string) => string) => T;
  }) =>
    readRows(
      requireSheet(workbook, sheet.title),
      sheet.headers,
      sheet.row,
      issues,
      { escaped: true },
    );
  const settingsText = readRows(
    requireSheet(workbook, "Settings"),
    ["JSON"],
    (get) => get("JSON"),
    issues,
    { escaped: true },
  ).join("");
  let settings: Settings;
  try {
    settings = JSON.parse(settingsText) as Settings;
  } catch {
    throw new Error("The XLSX backup contains invalid settings.");
  }
  const data = {
    accounts: read(sheets.accounts),
    transactions: read(sheets.transactions),
    loans: read(sheets.loans),
    budgets: read(sheets.budgets),
    goals: read(sheets.goals),
    settings,
  };
  const issue = issues[0];
  if (issue !== undefined)
    throw new Error(`${issue.field}, row ${issue.row}: ${issue.message}`);
  return makeBackup(data, readCell(metadata, 3));
}

function resolve<T extends { readonly id: string }>(
  items: readonly T[],
  reference: string,
  label: (item: T) => string,
): T {
  const exact = items.find((entry) => entry.id === reference);
  if (exact !== undefined) return exact;
  const matches = items.filter((entry) => label(entry) === reference);
  if (matches.length !== 1)
    throw new Error("Choose an existing, unambiguous reference.");
  return matches[0];
}

function asFraction(rate: string): string {
  const percentage = /^(\d+)(?:\.(\d+))?%$/u.exec(rate);
  if (percentage === null) return rate;
  const digits = percentage[1] + (percentage[2] ?? "");
  const scale = (percentage[2]?.length ?? 0) + 2;
  const magnitude = BigInt(digits)
    .toString()
    .padStart(scale + 1, "0");
  return `${magnitude.slice(0, -scale)}.${magnitude.slice(-scale)}`;
}

function mappedHeader<T extends Readonly<Record<string, string>>>(
  labels: T,
  header: string,
): string {
  if (!Object.hasOwn(labels, header))
    throw new Error("Workbook uses an unsupported input column.");
  return labels[header];
}

/** Read only the input cells from the legacy workbook's four finance sheets. */
export async function previewLegacyWorkbook(
  file: ArrayBuffer,
  settings: Settings,
  createId: () => string = () => crypto.randomUUID(),
): Promise<ImportPreview<LegacyWorkbookData>> {
  const issues: ImportIssue[] = [];
  const warnings: ImportIssue[] = [];
  const legacyRows = { headerRow: LEGACY_HEADER_ROW };
  try {
    const workbook = await loadWorkbook(file);
    for (const name of LEGACY_WORKBOOK_SHEETS) requireSheet(workbook, name);
    warnings.push({
      field: "Accounts",
      message: "Account Notes are skipped during import.",
    });
    const accounts = readRows<Account>(
      requireSheet(workbook, "Accounts"),
      ["Type", ...Object.values(LEGACY_ACCOUNT_HEADERS)],
      (get) => {
        const type = get("Type").trim();
        const accountType = resolve<AccountType>(
          settings.accountTypes,
          type,
          (item) => item.label,
        );
        return accountSheet.row((header) => {
          if (header === "ID") return createId();
          if (header === "Kind") return accountType.kind;
          if (header === "Type ID") return accountType.id;
          return get(mappedHeader(LEGACY_ACCOUNT_HEADERS, header));
        });
      },
      issues,
      legacyRows,
    );
    const transactions = readRows<Transaction>(
      requireSheet(workbook, "Transactions"),
      Object.values(LEGACY_TRANSACTION_HEADERS),
      (get) =>
        parseTransactionCells(
          (header) => get(LEGACY_TRANSACTION_HEADERS[header]),
          { accounts, categories: settings.categories },
          createId(),
        ),
      issues,
      legacyRows,
    );
    const loans = readRows<Loan>(
      requireSheet(workbook, "Loans"),
      Object.values(LEGACY_LOAN_HEADERS),
      (get) =>
        loanSheet.row((header) => {
          if (header === "ID") return createId();
          const value = get(mappedHeader(LEGACY_LOAN_HEADERS, header)).trim();
          if (header === "Account")
            return resolve(accounts, value, (item) => item.name).id;
          if (header === "Annual Rate") return asFraction(value);
          return value;
        }),
      issues,
      legacyRows,
    );
    const budgets = readRows<BudgetLine>(
      requireSheet(workbook, "Budget"),
      Object.values(LEGACY_BUDGET_HEADERS),
      (get) =>
        budgetSheet.row((header) => {
          if (header === "ID") return createId();
          const value = get(mappedHeader(LEGACY_BUDGET_HEADERS, header)).trim();
          if (header === "Category")
            return resolve(settings.categories, value, (item) => item.name).id;
          return value;
        }),
      issues,
      { ...legacyRows, skipRow: LEGACY_BUDGET_TOTAL_ROW },
    );
    if (issues.length > 0) return { rows: [], issues, warnings };
    const data = { accounts, transactions, loans, budgets };
    assertData({ ...data, goals: [], settings });
    return { rows: [data], issues, warnings };
  } catch (error) {
    return {
      rows: [],
      issues: [...issues, { message: (error as Error).message }],
      warnings,
    };
  }
}
