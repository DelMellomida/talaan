import { describe, expect, it } from "vitest";
import type { Ledger } from "../../../src/contracts/domain";
import type { Account, Loan, Transaction } from "../../../src/contracts/types";
import {
  accountBalance,
  cardUtilization,
  netWorthAt,
} from "../../../src/domain/balances";
import { budgetActual } from "../../../src/domain/budget";
import {
  summarizeCashFlow,
  summarizeYearCashFlow,
} from "../../../src/domain/cash-flow";
import { netWorthHistory } from "../../../src/domain/history";
import {
  addCalendarMonths,
  monthEnd,
  yearMonths,
} from "../../../src/domain/calendar";
import { loanSchedule, loanSummary } from "../../../src/domain/loans";
import {
  checkedMoney,
  minorUnits,
  roundMoney,
} from "../../../src/domain/money";

const checking: Account = {
  id: "checking",
  name: "Demo checking",
  accountTypeId: "checking",
  kind: "checking",
  openingBalance: 100_000,
};
const card: Account = {
  ...checking,
  id: "card",
  accountTypeId: "card",
  kind: "credit-card",
  openingBalance: 25_000,
  creditLimit: 100_000,
  dueDay: 15,
};
const loanAccount: Account = { ...checking, id: "loan", kind: "loan" };
const savings: Account = {
  ...checking,
  id: "savings",
  kind: "savings",
  openingBalance: 0,
};
const loan: Loan = {
  id: "demo-loan",
  accountId: "loan",
  principal: 60_000_000,
  annualRate: "0.09",
  termMonths: 48,
  startDate: "2024-02-29",
  paymentsMadeBeforeTracking: 7,
  extraPrincipalPaid: 0,
};
const base = {
  id: "demo",
  date: "2024-02-29",
  description: "Demo",
  accountId: "checking",
} as const;
const transactions: readonly Transaction[] = [
  { ...base, type: "income", categoryId: "salary", amount: 30_000 },
  { ...base, type: "expense", categoryId: "food", amount: 5_000 },
  {
    ...base,
    type: "transfer",
    categoryId: null,
    toAccountId: "savings",
    amount: 20_000,
  },
  {
    ...base,
    type: "transfer",
    accountId: "savings",
    categoryId: null,
    toAccountId: "checking",
    amount: 4_000,
  },
  {
    ...base,
    type: "debt-payment",
    categoryId: null,
    toAccountId: "card",
    amount: 7_000,
  },
  {
    ...base,
    type: "expense",
    accountId: "card",
    categoryId: "food",
    amount: 14_000,
  },
  {
    ...base,
    type: "income",
    accountId: "card",
    categoryId: "refund",
    amount: 2_000,
  },
  {
    ...base,
    type: "transfer",
    accountId: "card",
    categoryId: null,
    toAccountId: "checking",
    amount: 3_000,
  },
  {
    ...base,
    type: "transfer",
    categoryId: null,
    toAccountId: "card",
    amount: 1_000,
  },
  {
    ...base,
    type: "debt-payment",
    accountId: "card",
    categoryId: null,
    toAccountId: "checking",
    amount: 500,
  },
  {
    ...base,
    type: "income",
    date: "2024-03-01",
    categoryId: "salary",
    amount: 3_000,
  },
];
const ledger: Ledger = {
  accounts: [checking, card, savings],
  transactions,
  loans: [],
};
const loanPayment: Transaction = {
  ...base,
  type: "debt-payment",
  categoryId: null,
  toAccountId: loanAccount.id,
  amount: 1,
};

describe("account postings and net worth", () => {
  it("handles all asset and card directions, refunds, and inclusive cutoff dates", () => {
    expect(accountBalance(checking, ledger, "2024-02-28")).toBe(100_000);
    expect(accountBalance(checking, ledger, "2024-02-29")).toBe(104_500);
    expect(accountBalance(checking, ledger, "2024-03-01")).toBe(107_500);
    expect(accountBalance(card, ledger, "2024-02-29")).toBe(32_500);
    expect(accountBalance(savings, ledger, "2024-02-29")).toBe(16_000);
  });

  it("derives loan account balance from the model and rejects a missing model", () => {
    const withLoan = {
      accounts: [loanAccount],
      loans: [loan],
      transactions: [loanPayment],
    };
    expect(accountBalance(loanAccount, withLoan, "2024-02-29")).toBe(
      51_432_811,
    );
    expect(netWorthAt(withLoan, "2024-02-29")).toEqual({
      assets: 0,
      liabilities: 51_432_811,
      netWorth: -51_432_811,
    });
    expect(() => accountBalance(loanAccount, ledger, "2024-02-29")).toThrow(
      "associated loan",
    );
  });

  it("sums assets less liabilities, including an empty ledger", () => {
    expect(netWorthAt(ledger, "2024-02-29")).toEqual({
      assets: 120_500,
      liabilities: 32_500,
      netWorth: 88_000,
    });
    expect(
      netWorthAt({ accounts: [], loans: [], transactions: [] }, "2024-02-29"),
    ).toEqual({
      assets: 0,
      liabilities: 0,
      netWorth: 0,
    });
  });

  it("warns strictly above 30 percent and treats a zero limit as undefined", () => {
    expect(cardUtilization(30_000, 100_000)).toEqual({
      owed: 30_000,
      limit: 100_000,
      utilizationRatio: 0.3,
      warn: false,
    });
    expect(cardUtilization(30_001, 100_000).warn).toBe(true);
    expect(cardUtilization(1, 0)).toMatchObject({
      utilizationRatio: null,
      warn: false,
    });
  });
});

describe("rebuilt month-end history", () => {
  it("starts from opening balances, reports changes and omits future snapshots", () => {
    const entries = netWorthHistory(2024, ledger, "2024-03-31");
    expect(entries).toHaveLength(12);
    expect(entries[0]?.snapshot).toEqual({
      balances: [
        { accountId: "checking", balance: 100_000 },
        { accountId: "card", balance: 25_000 },
        { accountId: "savings", balance: 0 },
      ],
      totals: { assets: 100_000, liabilities: 25_000, netWorth: 75_000 },
      change: null,
    });
    expect(entries[1]?.snapshot?.change).toBe(13_000);
    expect(entries[2]?.snapshot?.change).toBe(3_000);
    expect(entries[3]).toEqual({ month: "2024-04", snapshot: null });
    expect(netWorthHistory(1, ledger, "0001-01-31")[0]?.snapshot?.change).toBe(
      null,
    );
  });

  it("uses the full month-end for the active month", () => {
    const entries = netWorthHistory(2024, ledger, "2024-02-01");
    expect(entries[1]?.snapshot?.totals.netWorth).toBe(88_000);
    expect(entries[2]?.snapshot).toBe(null);
  });

  it("matches the point-in-time totals for every realized month of a generated ledger", () => {
    const generated: Ledger = {
      ...ledger,
      transactions: yearMonths(2024).flatMap((month, index) => [
        {
          ...base,
          id: `income-${month}`,
          date: monthEnd(month),
          type: "income",
          categoryId: "salary",
          amount: 1_000 * (index + 1),
        },
        {
          ...base,
          id: `expense-${month}`,
          date: monthEnd(month),
          type: "expense",
          accountId: "card",
          categoryId: "food",
          amount: 250 * (index + 1),
        },
      ]),
    };
    for (const { month, snapshot } of netWorthHistory(
      2024,
      generated,
      "2024-12-31",
    )) {
      const totals = netWorthAt(generated, monthEnd(month));
      expect(snapshot?.totals).toEqual(totals);
      const balances = generated.accounts.map((account) => ({
        accountId: account.id,
        balance: accountBalance(account, generated, monthEnd(month)),
      }));
      expect(snapshot?.balances).toEqual(balances);
      expect(totals.netWorth).toBe(totals.assets - totals.liabilities);
    }
  });
});

describe("calendar-month cash flow", () => {
  it("returns twelve ordered calendar months including empty months", () => {
    const summary = summarizeYearCashFlow(2024, transactions, ["salary"]);
    expect(summary.map(({ month }) => month)).toEqual(yearMonths(2024));
    expect(summary[0]?.income).toBe(0);
    expect(summary[1]?.income).toBe(32_000);
    expect(summary[2]?.income).toBe(3_000);
    expect(summary[11]?.income).toBe(0);
  });

  it("uses salary category IDs and excludes transfers from net cash flow", () => {
    expect(summarizeCashFlow("2024-02", transactions, ["salary"])).toEqual({
      month: "2024-02",
      salary: 30_000,
      income: 32_000,
      expenses: 19_000,
      debtPayments: 7_500,
      netCashFlow: 5_500,
      savingsRate: 5_500 / 32_000,
    });
    expect(
      summarizeCashFlow("2024-03", transactions, ["salary"]),
    ).toMatchObject({
      salary: 3_000,
      income: 3_000,
      expenses: 0,
      debtPayments: 0,
      netCashFlow: 3_000,
      savingsRate: 1,
    });
    expect(
      summarizeCashFlow("2024-02", transactions, ["salary", "refund"]).salary,
    ).toBe(32_000);
  });

  it("returns null savings rate with zero income, including expense-only periods", () => {
    expect(
      summarizeCashFlow("2024-01", transactions, ["salary"]),
    ).toMatchObject({
      salary: 0,
      netCashFlow: 0,
      savingsRate: null,
    });
    const expenses = transactions.filter(
      (transaction) => transaction.type === "expense",
    );
    expect(summarizeCashFlow("2024-02", expenses, ["salary"])).toMatchObject({
      netCashFlow: -19_000,
      savingsRate: null,
    });
  });
});

describe("loan amortization", () => {
  it("matches the original PMT and balance after eight payments", () => {
    expect(loanSummary(loan, [loanPayment], "2024-02-29")).toEqual({
      monthlyPayment: 1_493_103,
      paymentsMade: 8,
      remainingBalance: 51_432_811,
      paidRatio: 8_567_189 / 60_000_000,
      payoffDate: "2028-02-29",
      lifetimeInterest: 11_668_922,
    });
    expect(loanSummary(loan, [loanPayment], "2024-02-28").paymentsMade).toBe(7);
    const schedule = loanSchedule(loan);
    expect(schedule[0]).toEqual({
      paymentNumber: 1,
      payment: 1_493_103,
      interest: 450_000,
      principal: 1_043_103,
      balanceAfter: 58_956_897,
    });
    expect(schedule[7]?.balanceAfter).toBe(51_432_811);
    expect(schedule.at(-1)?.balanceAfter).toBe(0);
    expect(schedule.reduce((sum, row) => sum + row.interest, 0)).toBe(
      11_668_922,
    );
  });

  it("rounds 0% schedules without creating interest and floors overpaid balances", () => {
    const freeLoan = {
      ...loan,
      principal: 10_000,
      termMonths: 3,
      annualRate: "0",
      paymentsMadeBeforeTracking: 0,
    };
    expect(
      loanSchedule(freeLoan).map((row) => [
        row.payment,
        row.interest,
        row.balanceAfter,
      ]),
    ).toEqual([
      [3_333, 0, 6_667],
      [3_334, 0, 3_333],
      [3_333, 0, 0],
    ]);
    expect(
      loanSummary(
        { ...freeLoan, extraPrincipalPaid: 1_000 },
        [loanPayment],
        "2024-02-29",
      ),
    ).toMatchObject({
      monthlyPayment: 3_333,
      remainingBalance: 5_667,
      lifetimeInterest: 0,
    });
    expect(
      loanSummary({ ...freeLoan, extraPrincipalPaid: 20_000 }, [], "2024-02-29")
        .remainingBalance,
    ).toBe(0);
    expect(
      loanSummary(
        { ...freeLoan, paymentsMadeBeforeTracking: 4 },
        [],
        "2024-02-29",
      ),
    ).toMatchObject({ paymentsMade: 4, remainingBalance: 0, paidRatio: 1 });
  });

  it("validates modeled inputs and handles zero principal", () => {
    expect(
      loanSummary({ ...loan, principal: 0 }, [], "2024-02-29").paidRatio,
    ).toBe(0);
    expect(() => loanSchedule({ ...loan, annualRate: "-0.05" })).toThrow(
      "nonnegative",
    );
    expect(() => loanSchedule({ ...loan, termMonths: 0 })).toThrow(
      "positive term",
    );
    expect(() =>
      loanSummary(
        { ...loan, paymentsMadeBeforeTracking: -1 },
        [],
        "2024-02-29",
      ),
    ).toThrow("Payments made");
  });
});

describe("budget, calendar, and minor-unit arithmetic", () => {
  it("counts only expenses by category inside both period bounds", () => {
    const actual = budgetActual(
      [
        { id: "food", categoryId: "food", monthlyAmount: 12_000 },
        { id: "transport", categoryId: "transport", monthlyAmount: 5_000 },
        { id: "uncapped", categoryId: "uncapped", monthlyAmount: 0 },
      ],
      [
        ...transactions,
        {
          ...base,
          type: "expense",
          date: "2024-01-31",
          categoryId: "food",
          amount: 2_000,
        },
        {
          ...base,
          type: "expense",
          date: "2024-02-01",
          categoryId: "food",
          amount: 1_000,
        },
        {
          ...base,
          type: "expense",
          date: "2024-03-01",
          categoryId: "food",
          amount: 2_000,
        },
        { ...base, type: "expense", categoryId: "uncapped", amount: 1 },
      ],
      { start: "2024-02-01", end: "2024-02-29" },
    );
    expect(actual).toEqual([
      {
        categoryId: "food",
        budget: 12_000,
        actual: 20_000,
        remaining: -8_000,
        usedRatio: 20_000 / 12_000,
        overBudget: true,
      },
      {
        categoryId: "transport",
        budget: 5_000,
        actual: 0,
        remaining: 5_000,
        usedRatio: 0,
        overBudget: false,
      },
      {
        categoryId: "uncapped",
        budget: 0,
        actual: 1,
        remaining: -1,
        usedRatio: null,
        overBudget: true,
      },
    ]);
  });

  it("uses calendar boundaries without time zones", () => {
    expect(yearMonths(2024)).toHaveLength(12);
    expect(yearMonths(2024).at(-1)).toBe("2024-12");
    expect(monthEnd("1900-02")).toBe("1900-02-28");
    expect(monthEnd("2000-02")).toBe("2000-02-29");
    expect(monthEnd("2024-04")).toBe("2024-04-30");
    expect(addCalendarMonths("2024-01-31", 1)).toBe("2024-02-29");
    expect(addCalendarMonths("2024-01-31", -1)).toBe("2023-12-31");
    expect(() => yearMonths(0)).toThrow("Calendar year");
  });

  it("rounds exact half-centavos away from zero and rejects unsafe values", () => {
    expect(roundMoney(5n, 2n)).toBe(3);
    expect(roundMoney(-5n, 2n)).toBe(-3);
    expect(() => minorUnits(1.5)).toThrow("safe integer");
    expect(() => checkedMoney(9_007_199_254_740_992n)).toThrow("safe integer");
  });
});
