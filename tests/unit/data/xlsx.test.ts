import { Workbook } from "exceljs";
import { describe, expect, it } from "vitest";
import { makeBackup } from "../../../src/data/backup";
import { defaultSettings, demoData } from "../../../src/data/defaults";
import {
  exportBackupXlsx,
  parseBackupXlsx,
  previewLegacyWorkbook,
} from "../../../src/data/xlsx";

const settings = defaultSettings();
const date = new Date("2025-02-05T00:00:00.000Z");
const note = "fabricated note that must never reach the import preview";

async function syntheticLegacyWorkbook(): Promise<ArrayBuffer> {
  const workbook = new Workbook();
  const accounts = workbook.addWorksheet("Accounts");
  accounts.getRow(1).values = ["Synthetic sheet title"];
  accounts.getRow(4).values = [
    "Account Name",
    "Type",
    "Opening Balance (₱)",
    "Current Balance (₱)",
    "Credit Limit (₱)",
    "Utilization",
    "Due Day of Month",
    "Notes",
  ];
  accounts.getRow(5).values = [
    "Sample cash",
    "Cash",
    505.05,
    { formula: "1+1" },
    null,
    null,
    null,
    note,
  ];
  accounts.getRow(6).values = ["Sample loan", "Loan", 0];
  accounts.getRow(7).values = [
    "Sample credit",
    "Credit Card",
    55.5,
    { formula: "1+1" },
    500,
    { formula: "1+1" },
    17,
  ];
  accounts.getCell("D8").value = { formula: "1+1" };

  const transactions = workbook.addWorksheet("Transactions");
  transactions.getRow(4).values = [
    "Date",
    "Description",
    "Category",
    "Type",
    "Account (from)",
    "To Account",
    "Amount (₱)",
  ];
  transactions.getRow(5).values = [
    date,
    "Synthetic debt payment",
    null,
    "Debt Payment",
    "Sample cash",
    "Sample loan",
    101.25,
  ];
  transactions.getCell("A5").numFmt = "dd-mmm-yyyy";

  const loans = workbook.addWorksheet("Loans");
  loans.getRow(4).values = [
    "Loan Name",
    "Original Principal (₱)",
    "Annual Interest Rate",
    "Term (months)",
    "Start Date",
    "Payments Made Before Tracking",
    "Monthly Payment (₱)",
    "Payments Made (total)",
    "Extra Principal Paid (₱)",
    "Remaining Balance (₱)",
    "% Paid Off",
    "Payoff Date",
    "Total Interest Over Life (₱)",
  ];
  loans.getRow(5).values = [
    "Sample loan",
    1000.01,
    0.125,
    12,
    date,
    2,
    { formula: "1+1" },
    { formula: "1+1" },
    12.3,
  ];
  loans.getCell("C5").numFmt = "0.00%";
  loans.getCell("E5").numFmt = "dd-mmm-yyyy";
  for (const field of ["J5", "K5", "L5", "M5"])
    loans.getCell(field).value = { formula: "1+1" };

  const budget = workbook.addWorksheet("Budget");
  budget.getRow(4).values = [
    "Expense Category",
    "Monthly Budget (₱)",
    "Actual (₱)",
    "Remaining (₱)",
    "% Used",
    "Status",
  ];
  budget.getRow(5).values = [
    "Groceries",
    240.5,
    { formula: "1+1" },
    { formula: "1+1" },
    { formula: "1+1" },
    { formula: "1+1" },
  ];
  budget.getRow(30).values = ["Total", { formula: "SUM(B5:B29)" }];
  return new Uint8Array(await workbook.xlsx.writeBuffer()).buffer;
}

describe("local XLSX processing", () => {
  it("round-trips the versioned backup including strings that look like formulas", async () => {
    const sample = demoData(settings);
    const data = {
      ...sample,
      accounts: sample.accounts.map((account) => ({
        ...account,
        name: "=fabricated account",
      })),
      settings,
    };
    const backup = makeBackup(data, "2025-02-05T00:00:00.000Z");
    const file = await exportBackupXlsx(backup);
    expect(await parseBackupXlsx(Uint8Array.from(file).buffer)).toEqual(backup);
  });

  it("imports legacy row-4 headers, preserves the input values and reports skipped notes separately", async () => {
    let next = 0;
    const outcome = await previewLegacyWorkbook(
      await syntheticLegacyWorkbook(),
      settings,
      () => `fixture-${++next}`,
    );
    expect(outcome.issues).toEqual([]);
    expect(outcome.warnings).toEqual([
      {
        field: "Accounts",
        message: "Account Notes are skipped during import.",
      },
    ]);
    expect(JSON.stringify(outcome)).not.toContain(note);
    expect(outcome.rows).toHaveLength(1);
    expect(outcome.rows[0]).toEqual({
      accounts: [
        {
          id: "fixture-1",
          name: "Sample cash",
          kind: "cash",
          accountTypeId: "cash",
          openingBalance: 50_505,
        },
        {
          id: "fixture-2",
          name: "Sample loan",
          kind: "loan",
          accountTypeId: "loan",
          openingBalance: 0,
        },
        {
          id: "fixture-3",
          name: "Sample credit",
          kind: "credit-card",
          accountTypeId: "credit-card",
          openingBalance: 5_550,
          creditLimit: 50_000,
          dueDay: 17,
        },
      ],
      transactions: [
        {
          id: "fixture-4",
          date: "2025-02-05",
          description: "Synthetic debt payment",
          type: "debt-payment",
          categoryId: null,
          accountId: "fixture-1",
          toAccountId: "fixture-2",
          amount: 10_125,
        },
      ],
      loans: [
        {
          id: "fixture-5",
          accountId: "fixture-2",
          principal: 100_001,
          annualRate: "0.125",
          termMonths: 12,
          startDate: "2025-02-05",
          paymentsMadeBeforeTracking: 2,
          extraPrincipalPaid: 1_230,
        },
      ],
      budgets: [
        { id: "fixture-6", categoryId: "groceries", monthlyAmount: 24_050 },
      ],
    });
  });
});
