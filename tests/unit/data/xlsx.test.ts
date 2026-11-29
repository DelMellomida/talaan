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

function syntheticDataWithGoals(): ReturnType<typeof demoData> {
  const sample = demoData(settings);
  return {
    ...sample,
    accounts: [
      ...sample.accounts,
      {
        id: "synthetic-investment",
        name: "Synthetic Investment",
        kind: "investment" as const,
        accountTypeId: "investment",
        openingBalance: 500_000,
      },
      {
        id: "synthetic-checking",
        name: "Synthetic Checking",
        kind: "checking" as const,
        accountTypeId: "checking",
        openingBalance: 1_200_000,
      },
      {
        id: "synthetic-loan-account-2",
        name: "Synthetic Loan Account 2",
        kind: "loan" as const,
        accountTypeId: "loan",
        openingBalance: 0,
      },
    ],
    transactions: [
      ...sample.transactions,
      {
        id: "synthetic-income-2",
        date: "2025-02-10",
        description: "Synthetic freelance",
        type: "income" as const,
        accountId: "demo-cash",
        categoryId: "salary",
        amount: 1_500_000,
      },
      {
        id: "synthetic-transfer-2",
        date: "2025-02-11",
        description: "Synthetic checking to investment",
        type: "transfer" as const,
        accountId: "synthetic-checking",
        toAccountId: "synthetic-investment",
        categoryId: null,
        amount: 300_000,
      },
    ],
    loans: [
      ...sample.loans,
      {
        id: "synthetic-loan-2",
        accountId: "synthetic-loan-account-2",
        principal: 2_000_000,
        annualRate: "0.06",
        termMonths: 24,
        startDate: "2025-01-01",
        paymentsMadeBeforeTracking: 0,
        extraPrincipalPaid: 50_000,
      },
    ],
    budgets: [
      ...sample.budgets,
      {
        id: "synthetic-budget-2",
        categoryId: "utilities",
        monthlyAmount: 600_000,
      },
    ],
    goals: [
      ...sample.goals,
      {
        id: "synthetic-goal-2",
        name: "Synthetic House Down Payment",
        targetAmount: 5_000_000,
        targetDate: "2027-12-31",
        linkedAccountId: "demo-savings",
      },
    ],
  };
}

function syntheticDataWithGoalsAndNewCategory() {
  const base = syntheticDataWithGoals();
  return {
    ...base,
    settings: {
      ...settings,
      categories: [
        ...settings.categories,
        { id: "utilities", name: "Utilities", kind: "expense" as const, archived: false },
      ],
    },
  };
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

  it("round-trips full synthetic dataset with all entity types through XLSX export/import", async () => {
    const data = syntheticDataWithGoalsAndNewCategory();
    const backup = makeBackup(data, "2025-02-15T00:00:00.000Z");
    const file = await exportBackupXlsx(backup);
    const restored = await parseBackupXlsx(Uint8Array.from(file).buffer);
    expect(restored.format).toBe("talaan-backup");
    expect(restored.version).toBe(1);
    expect(restored.data.accounts).toHaveLength(7);
    expect(restored.data.transactions).toHaveLength(6);
    expect(restored.data.loans).toHaveLength(2);
    expect(restored.data.budgets).toHaveLength(2);
    expect(restored.data.goals).toHaveLength(2);
    expect(restored.data.settings.categories).toHaveLength(3);
    expect(restored.data.accounts.find((a) => a.id === "synthetic-investment")).toEqual(
      data.accounts.find((a) => a.id === "synthetic-investment"),
    );
    expect(restored.data.goals.find((g) => g.id === "synthetic-goal-2")).toEqual(
      data.goals.find((g) => g.id === "synthetic-goal-2"),
    );
  });

  it("round-trips backup with zero-rate loan and all account kinds", async () => {
    const data = demoData(settings);
    const zeroRateLoan = {
      id: "zero-rate-loan",
      accountId: "zero-rate-loan-account",
      principal: 1_000_000,
      annualRate: "0",
      termMonths: 12,
      startDate: "2025-01-01" as const,
      paymentsMadeBeforeTracking: 0,
      extraPrincipalPaid: 0,
    };
    const extendedData = {
      ...data,
      loans: [...data.loans, zeroRateLoan],
      accounts: [
        ...data.accounts,
        {
          id: "zero-rate-loan-account",
          name: "Zero Rate Loan Account",
          kind: "loan" as const,
          accountTypeId: "loan",
          openingBalance: 0,
        },
      ],
    };
    const backup = makeBackup({ ...extendedData, settings }, "2025-03-01T00:00:00.000Z");
    const file = await exportBackupXlsx(backup);
    const restored = await parseBackupXlsx(Uint8Array.from(file).buffer);
    const restoredZeroRate = restored.data.loans.find((l) => l.id === "zero-rate-loan");
    expect(restoredZeroRate).toBeDefined();
    expect(restoredZeroRate!.annualRate).toBe("0");
  });

  it("preserves integer centavo amounts exactly through XLSX round-trip", async () => {
    const data = demoData(settings);
    const precisionAmounts = {
      accounts: data.accounts.map((a, i) => ({
        ...a,
        openingBalance: [100_000, 200_500, 300_075, 400_001, 500_999][i] ?? a.openingBalance,
      })),
      transactions: data.transactions.map((t, i) => ({
        ...t,
        amount: [99_999, 100_001, 50_050, 75_575][i] ?? t.amount,
      })),
      loans: data.loans.map((l) => ({
        ...l,
        principal: 1_234_567,
        extraPrincipalPaid: 76_543,
      })),
      budgets: data.budgets.map((b) => ({
        ...b,
        monthlyAmount: 450_050,
      })),
      goals: data.goals.map((g) => ({
        ...g,
        targetAmount: 1_234_567,
      })),
    };
    const backup = makeBackup({ ...precisionAmounts, settings }, "2025-04-01T00:00:00.000Z");
    const file = await exportBackupXlsx(backup);
    const restored = await parseBackupXlsx(Uint8Array.from(file).buffer);
    for (const account of restored.data.accounts) {
      expect(Number.isInteger(account.openingBalance)).toBe(true);
    }
    for (const tx of restored.data.transactions) {
      expect(Number.isInteger(tx.amount)).toBe(true);
    }
    for (const loan of restored.data.loans) {
      expect(Number.isInteger(loan.principal)).toBe(true);
      expect(Number.isInteger(loan.extraPrincipalPaid)).toBe(true);
    }
    for (const budget of restored.data.budgets) {
      expect(Number.isInteger(budget.monthlyAmount)).toBe(true);
    }
    for (const goal of restored.data.goals) {
      expect(Number.isInteger(goal.targetAmount)).toBe(true);
    }
    expect(restored.data.accounts[2].openingBalance).toBe(300_075);
    expect(restored.data.transactions[1].amount).toBe(100_001);
    expect(restored.data.loans[0].extraPrincipalPaid).toBe(76_543);
  });
});
