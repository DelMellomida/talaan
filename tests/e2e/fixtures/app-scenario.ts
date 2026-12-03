export const APP_SCENARIO = {
  date: "2025-01-15",
  fixedTime: "2025-01-15T04:00:00.000Z",
  accountNames: {
    checking: "QA Demo Checking",
    savings: "QA Demo Savings",
    card: "QA Demo Credit Card",
  },
  openingMajorUnits: { checking: "1000", savings: "200", card: "0" },
  cardLimitMajorUnits: "1000",
  cardDueDay: "20",
  transactions: {
    income: { description: "QA demo income", amountMajorUnits: "300" },
    checkingExpense: {
      description: "QA demo cash expense",
      amountMajorUnits: "100",
    },
    transfer: {
      description: "QA demo savings transfer",
      amountMajorUnits: "250",
    },
    cardExpense: {
      description: "QA demo card expense",
      amountMajorUnits: "120",
    },
    debtPayment: {
      description: "QA demo card payment",
      amountMajorUnits: "40",
    },
  },
  expectedMinorUnits: {
    checkingBalance: 91_000,
    savingsBalance: 45_000,
    cardOwed: 8_000,
    totalAssets: 136_000,
    netWorth: 128_000,
    income: 30_000,
    expenses: 22_000,
    debtPayments: 4_000,
    netCashFlow: 4_000,
  },
} as const;
