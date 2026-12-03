import type { DomainFunctions } from "../contracts/domain";
import { balanceSnapshot, cardUtilization } from "./balances";
import { budgetActual } from "./budget";
import { budgetPeriod } from "./calendar";
import { monthSummary } from "./cash-flow";

export const dashboardSummary: DomainFunctions["dashboardSummary"] = (
  month,
  ledger,
  budgets,
  settings,
  today,
) => {
  const { balances, totals } = balanceSnapshot(ledger, today);
  const balanceById = new Map(
    balances.map(({ accountId, balance }) => [accountId, balance]),
  );
  return {
    totals,
    cards: ledger.accounts.flatMap((account) =>
      account.kind === "credit-card"
        ? [
            {
              accountId: account.id,
              ...cardUtilization(
                balanceById.get(account.id) ?? 0,
                account.creditLimit,
              ),
            },
          ]
        : [],
    ),
    cashFlow: monthSummary(month, ledger, settings),
    budget: budgetActual(
      budgets,
      ledger.transactions,
      budgetPeriod(month, settings.budgetPeriodStartDay),
    ),
  };
};
