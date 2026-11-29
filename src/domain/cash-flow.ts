import type { DomainFunctions } from "../contracts/domain";
import { yearMonths } from "./calendar";
import { checkedMoney, minorUnits } from "./money";

export const monthSummary: DomainFunctions["monthSummary"] = (
  month,
  { transactions },
  settings,
) => {
  const salaryCategories = new Set(settings.salaryCategoryIds);
  let salary = 0n;
  let income = 0n;
  let expenses = 0n;
  let debtPayments = 0n;
  let totalTransfers = 0n;

  for (const transaction of transactions) {
    if (transaction.date.slice(0, 7) !== month) {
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
      case "transfer":
        totalTransfers += amount;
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
    totalTransfers: checkedMoney(totalTransfers),
  };
};

export const yearSummary: DomainFunctions["yearSummary"] = (
  year,
  ledger,
  settings,
) => yearMonths(year).map((month) => monthSummary(month, ledger, settings));
