import type { DomainFunctions } from "../contracts/domain";
import type { EntityId } from "../contracts/types";
import { checkedMoney, minorUnits } from "./money";

export const budgetActual: DomainFunctions["budgetActual"] = (
  lines,
  transactions,
  period,
) => {
  const expenseByCategory = new Map<EntityId, bigint>();
  for (const transaction of transactions) {
    if (
      transaction.type !== "expense" ||
      transaction.date < period.start ||
      transaction.date > period.end
    ) {
      continue;
    }
    const total = expenseByCategory.get(transaction.categoryId) ?? 0n;
    expenseByCategory.set(
      transaction.categoryId,
      total + minorUnits(transaction.amount),
    );
  }
  return lines.map(({ categoryId, monthlyAmount: budget }) => {
    const expense = expenseByCategory.get(categoryId) ?? 0n;
    const actual = checkedMoney(expense);
    const limit = minorUnits(budget);
    return {
      categoryId,
      budget,
      actual,
      remaining: checkedMoney(limit - expense),
      usedRatio: budget === 0 ? null : actual / budget,
      overBudget: expense > limit,
    };
  });
};
