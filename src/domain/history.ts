import type { DomainFunctions } from "../contracts/domain";
import { balanceSnapshot, netWorthAt } from "./balances";
import { monthEnd, monthKey, yearMonths } from "./calendar";
import { checkedMoney, minorUnits } from "./money";

export const netWorthHistory: DomainFunctions["netWorthHistory"] = (
  year,
  ledger,
  today,
) => {
  const months = yearMonths(year);
  let previous =
    year > 1
      ? netWorthAt(ledger, monthEnd(monthKey(year - 1, 12))).netWorth
      : null;
  return months.map((month) => {
    if (month > today.slice(0, 7)) {
      return { month, snapshot: null };
    }
    const end = monthEnd(month);
    const { balances, totals } = balanceSnapshot(ledger, end);
    const change =
      previous === null
        ? null
        : checkedMoney(minorUnits(totals.netWorth) - minorUnits(previous));
    previous = totals.netWorth;
    return { month, snapshot: { balances, totals, change } };
  });
};
