import type { MonthlySummary } from "../contracts/domain";
import type { MonthKey, Settings, Transaction } from "../contracts/types";
import { yearMonths } from "./calendar";
import { checkedMoney, minorUnits } from "./money";

export function summarizeCashFlow(
  month: MonthKey,
  transactions: readonly Transaction[],
  salaryCategoryIds: Settings["salaryCategoryIds"],
): Omit<MonthlySummary, "movedToSavings"> {
  const salaryCategories = new Set(salaryCategoryIds);
  let salary = 0n;
  let income = 0n;
  let expenses = 0n;
  let debtPayments = 0n;

  for (const transaction of transactions) {
    if (
      transaction.date.slice(0, 7) !== month ||
      transaction.type === "transfer"
    ) {
      continue;
    }
    const amount = minorUnits(transaction.amount);
    switch (transaction.type) {
      case "income":
        income += amount;
        if (salaryCategories.has(transaction.categoryId)) {
          salary += amount;
        }
        break;
      case "expense":
        expenses += amount;
        break;
      case "debt-payment":
        debtPayments += amount;
        break;
    }
  }

  const netCashFlow = checkedMoney(income - expenses - debtPayments);
  const totalIncome = checkedMoney(income);
  return {
    month,
    salary: checkedMoney(salary),
    income: totalIncome,
    expenses: checkedMoney(expenses),
    debtPayments: checkedMoney(debtPayments),
    netCashFlow,
    savingsRate: totalIncome === 0 ? null : netCashFlow / totalIncome,
  };
}

export function summarizeYearCashFlow(
  year: number,
  transactions: readonly Transaction[],
  salaryCategoryIds: Settings["salaryCategoryIds"],
): readonly Omit<MonthlySummary, "movedToSavings">[] {
  return yearMonths(year).map((month) =>
    summarizeCashFlow(month, transactions, salaryCategoryIds),
  );
}
