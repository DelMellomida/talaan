import { BACKUP_VERSION, type BackupV1 } from "../contracts/backup";
import type {
  Account,
  BudgetLine,
  LocalDate,
  Loan,
  SavingsGoal,
  Settings,
  Transaction,
} from "../contracts/types";

type RecordValue = Record<string, unknown>;
type Check = (value: unknown, path: string) => void;

function invalid(path: string, expected: string): never {
  throw new Error(`${path}: expected ${expected}.`);
}

export function object(value: unknown, path: string): RecordValue {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    invalid(path, "an object");
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null)
    invalid(path, "a plain object");
  return value as RecordValue;
}

function fields(
  value: unknown,
  path: string,
  checks: Record<string, Check>,
): RecordValue {
  const record = object(value, path);
  for (const key of Object.keys(record)) {
    if (!Object.hasOwn(checks, key))
      invalid(`${path}.${key}`, "a recognized field");
  }
  for (const [key, check] of Object.entries(checks)) {
    check(
      Object.hasOwn(record, key) ? record[key] : undefined,
      `${path}.${key}`,
    );
  }
  return record;
}

function text(max: number, min = 1): Check {
  return (value, path) => {
    if (
      typeof value !== "string" ||
      value.length < min ||
      value.length > max ||
      (min > 0 && value.trim().length === 0) ||
      value.includes("\0")
    ) {
      invalid(path, `text of ${min}–${max} characters`);
    }
  };
}

function integer(min = 0, max = Number.MAX_SAFE_INTEGER): Check {
  return (value, path) => {
    if (
      typeof value !== "number" ||
      !Number.isSafeInteger(value) ||
      value < min ||
      value > max
    ) {
      invalid(path, `an integer from ${min} to ${max}`);
    }
  };
}

function oneOf(...choices: readonly string[]): Check {
  return (value, path) => {
    if (typeof value !== "string" || !choices.includes(value))
      invalid(path, choices.join(" or "));
  };
}

function matches(pattern: RegExp, expected: string): Check {
  return (value, path) => {
    if (typeof value !== "string" || !pattern.test(value))
      invalid(path, expected);
  };
}

function list(check: Check): Check {
  return (value, path) => {
    if (!Array.isArray(value)) invalid(path, "an array");
    for (const [index, item] of value.entries())
      check(item, `${path}[${index + 1}]`);
  };
}

function nullable(check: Check): Check {
  return (value, path) => {
    if (value !== null) check(value, path);
  };
}

const id = text(128);
const name = text(160);
const money = integer(-Number.MAX_SAFE_INTEGER);
const day = integer(1, 31);
const boolean: Check = (value, path) => {
  if (typeof value !== "boolean") invalid(path, "true or false");
};
const accountKind = oneOf(
  "cash",
  "checking",
  "savings",
  "investment",
  "credit-card",
  "loan",
);

export function isLocalDate(value: unknown): value is LocalDate {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/u.test(value) ||
    value.startsWith("0000")
  ) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

const localDate: Check = (value, path) => {
  if (!isLocalDate(value)) invalid(path, "a valid YYYY-MM-DD date");
};

export const instant: Check = (value, path) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(value) ||
    !isLocalDate(value.slice(0, 10))
  )
    invalid(path, "a canonical UTC timestamp");
  const date = new Date(value);
  if (!Number.isFinite(date.getTime()) || date.toISOString() !== value) {
    invalid(path, "a canonical UTC timestamp");
  }
};

export function assertAccount(
  value: unknown,
  path = "Account",
): asserts value is Account {
  const { kind } = object(value, path);
  fields(value, path, {
    id,
    name,
    kind: accountKind,
    accountTypeId: id,
    openingBalance: kind === "credit-card" ? integer() : money,
    ...(kind === "credit-card" ? { creditLimit: integer(1), dueDay: day } : {}),
  });
}

export function assertTransaction(
  value: unknown,
  path = "Transaction",
): asserts value is Transaction {
  const { type } = object(value, path);
  const hasDestination = type === "transfer" || type === "debt-payment";
  fields(value, path, {
    id,
    date: localDate,
    description: text(500, 0),
    accountId: id,
    type: oneOf("income", "expense", "transfer", "debt-payment"),
    amount: integer(1),
    categoryId: hasDestination ? nullable(id) : id,
    ...(hasDestination ? { toAccountId: id } : {}),
  });
}

export function assertLoan(
  value: unknown,
  path = "Loan",
): asserts value is Loan {
  const record = fields(value, path, {
    id,
    accountId: id,
    principal: integer(1),
    annualRate: matches(
      /^\d{1,6}(?:\.\d{1,18})?$/u,
      "a non-negative decimal fraction",
    ),
    termMonths: integer(1),
    startDate: localDate,
    paymentsMadeBeforeTracking: integer(),
    extraPrincipalPaid: integer(),
  });
  if (
    (record.paymentsMadeBeforeTracking as number) >
    (record.termMonths as number)
  ) {
    invalid(
      `${path}.paymentsMadeBeforeTracking`,
      "a count within the loan term",
    );
  }
}

export function assertBudget(
  value: unknown,
  path = "Budget",
): asserts value is BudgetLine {
  fields(value, path, { id, categoryId: id, monthlyAmount: integer() });
}

export function assertGoal(
  value: unknown,
  path = "Savings goal",
): asserts value is SavingsGoal {
  fields(value, path, {
    id,
    name,
    targetAmount: integer(1),
    targetDate: nullable(localDate),
    linkedAccountId: nullable(id),
  });
}

export function assertSettings(
  value: unknown,
  path = "Settings",
): asserts value is Settings {
  const settings = fields(value, path, {
    currencyCode: matches(
      /^[A-Z]{3}$/u,
      "a three-letter uppercase currency code",
    ),
    currencySymbol: text(16),
    numberLocale: (locale, location) => {
      text(64)(locale, location);
      try {
        new Intl.NumberFormat(locale as string);
      } catch {
        invalid(location, "a locale identifier");
      }
    },
    dateFormat: oneOf("YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"),
    budgetPeriodStartDay: day,
    payCycleDays: list(day),
    categories: list((category, location) => {
      fields(category, location, {
        id,
        name,
        kind: oneOf("income", "expense"),
        archived: boolean,
      });
    }),
    salaryCategoryIds: list(id),
    accountTypes: list((type, location) => {
      fields(type, location, { id, label: name, kind: accountKind });
    }),
    dashboardWidgets: list((widget, location) => {
      fields(widget, location, {
        id: oneOf(
          "net-worth",
          "credit-cards",
          "monthly-cash-flow",
          "budget-vs-actual",
          "savings",
        ),
        visible: boolean,
      });
    }),
    theme: oneOf("light", "dark", "system"),
    accentColor: matches(/^#[0-9a-f]{6}$/iu, "a six-digit hex color"),
  }) as unknown as Settings;
  const categories = index(settings.categories, `${path}.categories`);
  index(settings.accountTypes, `${path}.accountTypes`);
  index(settings.dashboardWidgets, `${path}.dashboardWidgets`);
  unique(settings.payCycleDays, `${path}.payCycleDays`);
  unique(settings.salaryCategoryIds, `${path}.salaryCategoryIds`);
  for (const categoryId of settings.salaryCategoryIds) {
    if (categories.get(categoryId)?.kind !== "income") {
      invalid(`${path}.salaryCategoryIds`, "existing income categories");
    }
  }
}

function unique(values: readonly unknown[], path: string): void {
  if (new Set(values).size !== values.length) invalid(path, "unique values");
}

function index<T extends { readonly id: string }>(
  rows: readonly T[],
  path: string,
): Map<string, T> {
  unique(
    rows.map((row) => row.id),
    path,
  );
  return new Map(rows.map((row) => [row.id, row]));
}

export function assertData(value: unknown): asserts value is BackupV1["data"] {
  const data = fields(value, "Backup data", {
    accounts: list(assertAccount),
    transactions: list(assertTransaction),
    loans: list(assertLoan),
    budgets: list(assertBudget),
    goals: list(assertGoal),
    settings: assertSettings,
  }) as unknown as BackupV1["data"];
  const accounts = index(data.accounts, "Account IDs");
  const accountTypes = index(data.settings.accountTypes, "Account type IDs");
  const categories = index(data.settings.categories, "Category IDs");
  index(data.transactions, "Transaction IDs");
  index(data.loans, "Loan IDs");
  index(data.budgets, "Budget IDs");
  index(data.goals, "Goal IDs");
  unique(
    data.loans.map((row) => row.accountId),
    "Loan accounts",
  );
  unique(
    data.budgets.map((row) => row.categoryId),
    "Budget categories",
  );
  for (const account of data.accounts) {
    if (accountTypes.get(account.accountTypeId)?.kind !== account.kind) {
      invalid("Account type", "an existing account type with the same kind");
    }
  }
  for (const transaction of data.transactions) {
    if (!accounts.has(transaction.accountId))
      invalid("Transaction account", "an existing account");
    const destination = transaction.toAccountId;
    if (
      destination !== undefined &&
      (!accounts.has(destination) || destination === transaction.accountId)
    ) {
      invalid("Transaction destination", "a different existing account");
    }
    if (transaction.type === "income" || transaction.type === "expense") {
      if (categories.get(transaction.categoryId)?.kind !== transaction.type) {
        invalid(
          "Transaction category",
          "an existing category of the matching kind",
        );
      }
    } else if (
      transaction.categoryId !== null &&
      !categories.has(transaction.categoryId)
    ) {
      invalid("Transaction category", "an existing category or null");
    }
  }
  for (const loan of data.loans) {
    if (accounts.get(loan.accountId)?.kind !== "loan")
      invalid("Loan account", "an existing loan account");
  }
  for (const budget of data.budgets) {
    if (categories.get(budget.categoryId)?.kind !== "expense")
      invalid("Budget category", "an existing expense category");
  }
  for (const goal of data.goals) {
    if (
      goal.linkedAccountId !== null &&
      accounts.get(goal.linkedAccountId)?.kind !== "savings"
    ) {
      invalid("Goal account", "an existing savings account or null");
    }
  }
}

export function assertBackup(value: unknown): asserts value is BackupV1 {
  fields(value, "Backup", {
    format: oneOf("talaan-backup"),
    version: integer(BACKUP_VERSION, BACKUP_VERSION),
    exportedAt: instant,
    data: assertData,
  });
}
