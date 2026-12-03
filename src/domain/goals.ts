import type { DomainFunctions } from "../contracts/domain";
import { contributionMonths } from "./calendar";
import { checkedMoney, minorUnits } from "./money";

export const goalProgress: DomainFunctions["goalProgress"] = (
  goal,
  saved,
  today,
) => {
  const target = minorUnits(goal.targetAmount);
  const outstanding = target - minorUnits(saved);
  const remaining = outstanding > 0n ? outstanding : 0n;
  const months =
    goal.targetDate === null
      ? null
      : BigInt(contributionMonths(today, goal.targetDate));
  return {
    saved,
    remaining: checkedMoney(remaining),
    progressRatio: target === 0n ? 0 : saved / goal.targetAmount,
    requiredMonthlyAmount:
      months === null ? null : checkedMoney((remaining + months - 1n) / months),
  };
};
