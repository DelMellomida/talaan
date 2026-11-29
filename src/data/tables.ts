import type { BackupV1 } from "../contracts/backup";
import {
  assertAccount,
  assertBudget,
  assertGoal,
  assertLoan,
  assertTransaction,
} from "./validation";
import { formatAmount, parseAmount, transactionCells, writeCsv } from "./csv";

type Data = BackupV1["data"];
type Name = Exclude<keyof Data, "settings">;
type Entry = Data[Name][number];
type Sheet<T extends Entry> = {
  readonly title: string;
  readonly headers: readonly string[];
  cells(row: T): string[];
  row(get: (column: string) => string): T;
};

export const accountSheet: Sheet<Data["accounts"][number]> = {
  title: "Accounts",
  headers: [
    "ID",
    "Name",
    "Type ID",
    "Kind",
    "Opening Balance",
    "Credit Limit",
    "Due Day",
  ],
  cells: (row) => [
    row.id,
    row.name,
    row.accountTypeId,
    row.kind,
    formatAmount(row.openingBalance),
    row.kind === "credit-card" ? formatAmount(row.creditLimit) : "",
    row.kind === "credit-card" ? String(row.dueDay) : "",
  ],
  row: (get) => {
    const kind = get("Kind");
    const row: unknown = {
      id: get("ID"),
      name: get("Name"),
      accountTypeId: get("Type ID"),
      kind,
      openingBalance: parseAmount(get("Opening Balance")),
      ...(kind === "credit-card"
        ? {
            creditLimit: parseAmount(get("Credit Limit")),
            dueDay: parseInteger(get("Due Day")),
          }
        : {}),
    };
    assertAccount(row);
    return row;
  },
};

function parseInteger(value: string): number {
  if (!/^\d+$/u.test(value)) throw new Error("Enter a whole number.");
  return Number(value);
}

export const loanSheet: Sheet<Data["loans"][number]> = {
  title: "Loans",
  headers: [
    "ID",
    "Account",
    "Principal",
    "Annual Rate",
    "Term (Months)",
    "Start Date",
    "Prior Payments",
    "Extra Principal",
  ],
  cells: (row) => [
    row.id,
    row.accountId,
    formatAmount(row.principal),
    row.annualRate,
    String(row.termMonths),
    row.startDate,
    String(row.paymentsMadeBeforeTracking),
    formatAmount(row.extraPrincipalPaid),
  ],
  row: (get) => {
    const row: unknown = {
      id: get("ID"),
      accountId: get("Account"),
      principal: parseAmount(get("Principal")),
      annualRate: get("Annual Rate"),
      termMonths: parseInteger(get("Term (Months)")),
      startDate: get("Start Date"),
      paymentsMadeBeforeTracking: parseInteger(get("Prior Payments")),
      extraPrincipalPaid: parseAmount(get("Extra Principal")),
    };
    assertLoan(row);
    return row;
  },
};

export const budgetSheet: Sheet<Data["budgets"][number]> = {
  title: "Budget",
  headers: ["ID", "Category", "Monthly Amount"],
  cells: (row) => [row.id, row.categoryId, formatAmount(row.monthlyAmount)],
  row: (get) => {
    const row: unknown = {
      id: get("ID"),
      categoryId: get("Category"),
      monthlyAmount: parseAmount(get("Monthly Amount")),
    };
    assertBudget(row);
    return row;
  },
};

const goalSheet: Sheet<Data["goals"][number]> = {
  title: "Goals",
  headers: ["ID", "Name", "Target Amount", "Target Date", "Linked Account"],
  cells: (row) => [
    row.id,
    row.name,
    formatAmount(row.targetAmount),
    row.targetDate ?? "",
    row.linkedAccountId ?? "",
  ],
  row: (get) => {
    const row: unknown = {
      id: get("ID"),
      name: get("Name"),
      targetAmount: parseAmount(get("Target Amount")),
      targetDate: get("Target Date") || null,
      linkedAccountId: get("Linked Account") || null,
    };
    assertGoal(row);
    return row;
  },
};

const transactionSheet: Sheet<Data["transactions"][number]> = {
  title: "Transactions",
  headers: [
    "ID",
    "Date",
    "Description",
    "Category",
    "Type",
    "Account",
    "To Account",
    "Amount",
  ],
  cells: (row) => [row.id, ...transactionCells(row)],
  row: (get) => {
    const type = get("Type").toLowerCase().replaceAll(" ", "-");
    const toAccountId = get("To Account");
    const row: unknown = {
      id: get("ID"),
      date: get("Date"),
      description: get("Description"),
      categoryId: get("Category") || null,
      type,
      accountId: get("Account"),
      amount: parseAmount(get("Amount")),
      ...(toAccountId === "" ? {} : { toAccountId }),
    };
    assertTransaction(row);
    return row;
  },
};

export const sheets = {
  accounts: accountSheet,
  transactions: transactionSheet,
  loans: loanSheet,
  budgets: budgetSheet,
  goals: goalSheet,
} satisfies { [K in Name]: Sheet<Data[K][number]> };

export function tableRows<K extends Name>(
  name: K,
  data: Data,
): readonly (readonly string[])[] {
  const sheet = sheets[name] as Sheet<Data[K][number]>;
  return [sheet.headers, ...data[name].map((entry) => sheet.cells(entry))];
}

export function exportTableCsv(name: keyof Data, data: Data): string {
  if (name === "settings")
    return writeCsv([
      ["Setting", "Value"],
      ...Object.entries(data.settings).map(([key, value]) => [
        key,
        JSON.stringify(value),
      ]),
    ]);
  return writeCsv(tableRows(name, data));
}
