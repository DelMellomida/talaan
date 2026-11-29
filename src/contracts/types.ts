/** Every monetary value is an integer minor-unit amount within the safe integer range. */
export type Money = number;
export type EntityId = string;
/** Calendar dates are ISO YYYY-MM-DD, without a time zone or time of day. */
export type LocalDate = `${number}-${number}-${number}`;
export type MonthKey = `${number}-${number}`;
/** UTC timestamps use canonical ISO 8601 instants. */
export type Instant = string;

export type AccountKind =
  "cash" | "checking" | "savings" | "investment" | "credit-card" | "loan";

interface AccountBase {
  readonly id: EntityId;
  readonly name: string;
  readonly accountTypeId: EntityId;
  readonly openingBalance: Money;
}

export type Account =
  | (AccountBase & {
      readonly kind: Exclude<AccountKind, "credit-card" | "loan">;
    })
  | (AccountBase & {
      readonly kind: "credit-card";
      /** Positive opening balances represent money owed. */
      readonly creditLimit: Money;
      readonly dueDay: number;
    })
  | (AccountBase & {
      readonly kind: "loan";
      /** Balance comes solely from the associated loan model. */
    });

interface TransactionBase {
  readonly id: EntityId;
  readonly date: LocalDate;
  readonly description: string;
  readonly accountId: EntityId;
  /** Strictly positive across all transaction kinds. */
  readonly amount: Money;
}

export type Transaction =
  | (TransactionBase & {
      readonly type: "income" | "expense";
      readonly categoryId: EntityId;
      readonly toAccountId?: never;
    })
  | (TransactionBase & {
      readonly type: "transfer" | "debt-payment";
      readonly categoryId: EntityId | null;
      readonly toAccountId: EntityId;
    });

export interface Loan {
  readonly id: EntityId;
  readonly accountId: EntityId;
  readonly principal: Money;
  /** An exact decimal fraction string, for example "0.12" for 12%. */
  readonly annualRate: string;
  readonly termMonths: number;
  readonly startDate: LocalDate;
  readonly paymentsMadeBeforeTracking: number;
  readonly extraPrincipalPaid: Money;
}

export interface BudgetLine {
  readonly id: EntityId;
  readonly categoryId: EntityId;
  readonly monthlyAmount: Money;
}

export interface SavingsGoal {
  readonly id: EntityId;
  readonly name: string;
  readonly targetAmount: Money;
  readonly targetDate: LocalDate | null;
  readonly linkedAccountId: EntityId | null;
}

export interface Category {
  readonly id: EntityId;
  readonly name: string;
  readonly kind: "income" | "expense";
  readonly archived: boolean;
}

export interface AccountType {
  readonly id: EntityId;
  readonly label: string;
  /** Editable labels do not determine how balances are computed. */
  readonly kind: AccountKind;
}

export type DashboardWidget =
  | "net-worth"
  | "credit-cards"
  | "monthly-cash-flow"
  | "budget-vs-actual"
  | "savings";

export interface Settings {
  readonly currencyCode: string;
  readonly currencySymbol: string;
  readonly numberLocale: string;
  readonly dateFormat: "YYYY-MM-DD" | "DD/MM/YYYY" | "MM/DD/YYYY";
  readonly budgetPeriodStartDay: number;
  readonly payCycleDays: readonly number[];
  readonly categories: readonly Category[];
  readonly salaryCategoryIds: readonly EntityId[];
  readonly accountTypes: readonly AccountType[];
  /** The array order is the dashboard display order. */
  readonly dashboardWidgets: readonly {
    readonly id: DashboardWidget;
    readonly visible: boolean;
  }[];
  readonly theme: "light" | "dark" | "system";
  readonly accentColor: string;
}
