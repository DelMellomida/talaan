import type { DomainFunctions } from "../contracts/domain";
import { accountBalance, cardUtilization, netWorthAt } from "./balances";
import { budgetActual } from "./budget";
import { monthSummary, yearSummary } from "./cash-flow";
import { dashboardSummary } from "./dashboard";
import { goalProgress } from "./goals";
import { netWorthHistory } from "./history";
import { loanSchedule, loanSummary } from "./loans";

export const domainFunctions = {
  accountBalance,
  loanSchedule,
  loanSummary,
  budgetActual,
  monthSummary,
  yearSummary,
  netWorthAt,
  netWorthHistory,
  goalProgress,
  cardUtilization,
  dashboardSummary,
} satisfies DomainFunctions;
