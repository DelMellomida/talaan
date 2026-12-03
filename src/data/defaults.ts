import type { BackupV1 } from "../contracts/backup";
import type { LocalDate, Settings } from "../contracts/types";

const DEFAULT_SETTINGS = {
  currencyCode: "PHP",
  currencySymbol: "₱",
  numberLocale: "en-PH",
  dateFormat: "YYYY-MM-DD",
  budgetPeriodStartDay: 1,
  payCycleDays: [],
  categories: [
    { id: "salary", name: "Salary", kind: "income", archived: false },
    { id: "groceries", name: "Groceries", kind: "expense", archived: false },
  ],
  salaryCategoryIds: ["salary"],
  accountTypes: [
    { id: "cash", label: "Cash", kind: "cash" },
    { id: "checking", label: "Checking", kind: "checking" },
    { id: "savings", label: "Savings", kind: "savings" },
    { id: "investment", label: "Investment", kind: "investment" },
    { id: "credit-card", label: "Credit Card", kind: "credit-card" },
    { id: "loan", label: "Loan", kind: "loan" },
  ],
  dashboardWidgets: [
    { id: "net-worth", visible: true },
    { id: "credit-cards", visible: true },
    { id: "monthly-cash-flow", visible: true },
    { id: "budget-vs-actual", visible: true },
    { id: "savings", visible: true },
  ],
  theme: "system",
  accentColor: "#1D3FAE",
} satisfies Settings;

export function defaultSettings(): Settings {
  return structuredClone(DEFAULT_SETTINGS);
}

export function demoData(
  settings: Settings,
): Omit<BackupV1["data"], "settings"> {
  const findType = (kind: Settings["accountTypes"][number]["kind"]) => {
    const type = settings.accountTypes.find((entry) => entry.kind === kind);
    if (type === undefined)
      throw new Error(
        `Add an account type for ${kind} before loading demo data.`,
      );
    return type.id;
  };
  const income = settings.categories.find(
    (category) => category.kind === "income" && !category.archived,
  );
  const expense = settings.categories.find(
    (category) => category.kind === "expense" && !category.archived,
  );
  if (income === undefined || expense === undefined) {
    throw new Error(
      "Add an active income and expense category before loading demo data.",
    );
  }
  const month = new Date().toISOString().slice(0, 7);
  const date = (day: string) => `${month}-${day}` as LocalDate;
  return {
    accounts: [
      {
        id: "demo-cash",
        name: "Demo · Cash",
        kind: "cash",
        accountTypeId: findType("cash"),
        openingBalance: 100_000,
      },
      {
        id: "demo-savings",
        name: "Demo · Savings",
        kind: "savings",
        accountTypeId: findType("savings"),
        openingBalance: 300_000,
      },
      {
        id: "demo-card",
        name: "Demo · Credit card",
        kind: "credit-card",
        accountTypeId: findType("credit-card"),
        openingBalance: 50_000,
        creditLimit: 2_000_000,
        dueDay: 25,
      },
      {
        id: "demo-loan-account",
        name: "Demo · Loan",
        kind: "loan",
        accountTypeId: findType("loan"),
        openingBalance: 0,
      },
    ],
    transactions: [
      {
        id: "demo-income",
        date: date("01"),
        description: "Demo · Pay",
        type: "income",
        accountId: "demo-cash",
        categoryId: income.id,
        amount: 2_500_000,
      },
      {
        id: "demo-expense",
        date: date("02"),
        description: "Demo · Groceries",
        type: "expense",
        accountId: "demo-card",
        categoryId: expense.id,
        amount: 95_000,
      },
      {
        id: "demo-transfer",
        date: date("03"),
        description: "Demo · Savings transfer",
        type: "transfer",
        accountId: "demo-cash",
        toAccountId: "demo-savings",
        categoryId: null,
        amount: 350_000,
      },
      {
        id: "demo-payment",
        date: date("04"),
        description: "Demo · Loan payment",
        type: "debt-payment",
        accountId: "demo-cash",
        toAccountId: "demo-loan-account",
        categoryId: null,
        amount: 150_000,
      },
    ],
    loans: [
      {
        id: "demo-loan",
        accountId: "demo-loan-account",
        principal: 900_000,
        annualRate: "0",
        termMonths: 6,
        startDate: date("01"),
        paymentsMadeBeforeTracking: 0,
        extraPrincipalPaid: 0,
      },
    ],
    budgets: [
      { id: "demo-budget", categoryId: expense.id, monthlyAmount: 450_000 },
    ],
    goals: [
      {
        id: "demo-goal",
        name: "Demo · Emergency fund",
        targetAmount: 1_200_000,
        targetDate: null,
        linkedAccountId: "demo-savings",
      },
    ],
  };
}
