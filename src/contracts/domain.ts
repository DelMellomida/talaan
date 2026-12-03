import type {
  Account,
  BudgetLine,
  EntityId,
  Loan,
  LocalDate,
  Money,
  MonthKey,
  SavingsGoal,
  Settings,
  Transaction,
} from "./types";

export interface Ledger {
  readonly accounts: readonly Account[];
  readonly transactions: readonly Transaction[];
  readonly loans: readonly Loan[];
}

export interface DateRange {
  readonly start: LocalDate;
  readonly end: LocalDate;
}

export interface BalanceLine {
  readonly accountId: EntityId;
  readonly balance: Money;
}

export interface NetWorthTotals {
  readonly assets: Money;
  readonly liabilities: Money;
  readonly netWorth: Money;
}

export interface LoanPayment {
  readonly paymentNumber: number;
  readonly payment: Money;
  readonly interest: Money;
  readonly principal: Money;
  readonly balanceAfter: Money;
}

export interface LoanSummary {
  readonly monthlyPayment: Money;
  readonly paymentsMade: number;
  readonly remainingBalance: Money;
  readonly paidRatio: number;
  readonly payoffDate: LocalDate;
  readonly lifetimeInterest: Money;
}

export interface BudgetResult {
  readonly categoryId: EntityId;
  readonly budget: Money;
  readonly actual: Money;
  readonly remaining: Money;
  /** Null for a zero budget. The over-budget flag still applies. */
  readonly usedRatio: number | null;
  readonly overBudget: boolean;
}

export interface MonthlySummary {
  readonly month: MonthKey;
  readonly salary: Money;
  readonly income: Money;
  readonly expenses: Money;
  readonly debtPayments: Money;
  readonly netCashFlow: Money;
  /** Null when the denominator is zero. */
  readonly savingsRate: number | null;
  /** Total across all transfer transactions in the month. */
  readonly totalTransfers: Money;
}

export interface NetWorthMonth {
  readonly month: MonthKey;
  /** Future months have no realized balance or totals. */
  readonly snapshot: {
    readonly balances: readonly BalanceLine[];
    readonly totals: NetWorthTotals;
    readonly change: Money | null;
  } | null;
}

export interface GoalProgress {
  readonly saved: Money;
  readonly remaining: Money;
  readonly progressRatio: number;
  readonly requiredMonthlyAmount: Money | null;
}

export interface CardUtilization {
  readonly owed: Money;
  readonly limit: Money;
  readonly utilizationRatio: number | null;
  readonly warn: boolean;
}

export interface DashboardSummary {
  readonly totals: NetWorthTotals;
  readonly cards: readonly (CardUtilization & {
    readonly accountId: EntityId;
  })[];
  readonly cashFlow: MonthlySummary;
  readonly budget: readonly BudgetResult[];
}

/** Pure finance calculations. Ratios are fractions, and date bounds are inclusive. */
export interface DomainFunctions {
  accountBalance(account: Account, ledger: Ledger, asOf: LocalDate): Money;
  loanSchedule(loan: Loan): readonly LoanPayment[];
  loanSummary(
    loan: Loan,
    transactions: readonly Transaction[],
    asOf: LocalDate,
  ): LoanSummary;
  budgetActual(
    lines: readonly BudgetLine[],
    transactions: readonly Transaction[],
    period: DateRange,
  ): readonly BudgetResult[];
  monthSummary(
    month: MonthKey,
    ledger: Ledger,
    settings: Settings,
  ): MonthlySummary;
  yearSummary(
    year: number,
    ledger: Ledger,
    settings: Settings,
  ): readonly MonthlySummary[];
  netWorthAt(ledger: Ledger, asOf: LocalDate): NetWorthTotals;
  netWorthHistory(
    year: number,
    ledger: Ledger,
    today: LocalDate,
  ): readonly NetWorthMonth[];
  goalProgress(goal: SavingsGoal, saved: Money, today: LocalDate): GoalProgress;
  cardUtilization(owed: Money, limit: Money): CardUtilization;
  dashboardSummary(
    month: MonthKey,
    ledger: Ledger,
    budgets: readonly BudgetLine[],
    settings: Settings,
    today: LocalDate,
  ): DashboardSummary;
}
