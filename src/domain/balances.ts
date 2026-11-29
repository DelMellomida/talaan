import type {
  BalanceLine,
  DomainFunctions,
  Ledger,
  NetWorthTotals,
} from "../contracts/domain";
import type { EntityId, LocalDate, Transaction } from "../contracts/types";
import { loanSummary } from "./loans";
import { checkedMoney, minorUnits } from "./money";

function posting(transaction: Transaction, accountId: EntityId): bigint {
  const source = transaction.accountId === accountId;
  const amount = minorUnits(transaction.amount);
  switch (transaction.type) {
    case "income":
      return source ? amount : 0n;
    case "expense":
      return source ? -amount : 0n;
    case "transfer":
    case "debt-payment": {
      const destination = transaction.toAccountId === accountId;
      return (destination ? amount : 0n) - (source ? amount : 0n);
    }
  }
}

export const accountBalance: DomainFunctions["accountBalance"] = (
  account,
  ledger,
  asOf,
) => {
  if (account.kind === "loan") {
    const loan = ledger.loans.find(
      (candidate) => candidate.accountId === account.id,
    );
    if (!loan) {
      throw new RangeError("Loan account requires an associated loan model.");
    }
    if (asOf < loan.startDate) {
      return checkedMoney(minorUnits(account.openingBalance));
    }
    return loanSummary(loan, ledger.transactions, asOf).remainingBalance;
  }

  let balance = minorUnits(account.openingBalance);
  const sign = account.kind === "credit-card" ? -1n : 1n;
  for (const transaction of ledger.transactions) {
    if (transaction.date <= asOf) {
      balance += sign * posting(transaction, account.id);
    }
  }
  return checkedMoney(balance);
};

export function balanceSnapshot(
  ledger: Ledger,
  asOf: LocalDate,
): { balances: readonly BalanceLine[]; totals: NetWorthTotals } {
  let assets = 0n;
  let liabilities = 0n;
  const balances = ledger.accounts.map((account) => {
    const balance = accountBalance(account, ledger, asOf);
    if (account.kind === "credit-card" || account.kind === "loan") {
      liabilities += minorUnits(balance);
    } else {
      assets += minorUnits(balance);
    }
    return { accountId: account.id, balance };
  });
  return {
    balances,
    totals: {
      assets: checkedMoney(assets),
      liabilities: checkedMoney(liabilities),
      netWorth: checkedMoney(assets - liabilities),
    },
  };
}

export const netWorthAt: DomainFunctions["netWorthAt"] = (ledger, asOf) =>
  balanceSnapshot(ledger, asOf).totals;

export const cardUtilization: DomainFunctions["cardUtilization"] = (
  owed,
  limit,
) => {
  const balance = minorUnits(owed);
  const maximum = minorUnits(limit);
  return {
    owed,
    limit,
    utilizationRatio: limit === 0 ? null : owed / limit,
    warn: maximum > 0n && balance * 10n > maximum * 3n,
  };
};
