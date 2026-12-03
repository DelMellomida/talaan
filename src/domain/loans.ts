import type { DomainFunctions } from "../contracts/domain";
import type { Loan, Money } from "../contracts/types";
import { addCalendarMonths } from "./calendar";
import {
  checkedMoney,
  minorUnits,
  roundedMinorUnits,
  roundMoney,
} from "./money";

function loanTerms(loan: Loan) {
  const principal = minorUnits(loan.principal);
  const rate = /^(\d+)(?:\.(\d+))?$/.exec(loan.annualRate);
  const term = loan.termMonths;
  if (principal < 0n || !rate || !Number.isSafeInteger(term) || term < 1) {
    throw new RangeError(
      "Loan requires nonnegative principal and rate and a positive term.",
    );
  }
  // A term outside the supported calendar cannot have a representable payoff.
  addCalendarMonths(loan.startDate, term);
  const fraction = rate[2] ?? "";
  const rateNumerator = BigInt(`${rate[1]}${fraction}`);
  const rateDenominator = 12n * 10n ** BigInt(fraction.length);
  return { principal, term, rateNumerator, rateDenominator };
}

function amortization(loan: Loan) {
  const { principal, term, rateNumerator, rateDenominator } = loanTerms(loan);
  const termInteger = BigInt(term);
  if (rateNumerator === 0n) {
    return {
      principal,
      payment: principal,
      denominator: termInteger,
      advance: (state: bigint) => state + principal,
      opening: 0n,
      balanceAt: (state: bigint) => principal * termInteger - state,
      balanceAfter: (count: number) =>
        principal * (termInteger - BigInt(count)),
    };
  }

  // Work with exact rational centavos. With growth (a/b), the remaining
  // principal after k payments is P * (a^n - a^k*b^(n-k)) / (a^n - b^n).
  const a = rateDenominator + rateNumerator;
  const b = rateDenominator;
  const an = a ** termInteger;
  const bn = b ** termInteger;
  const denominator = b * (an - bn);
  const scaledPrincipal = principal * b;
  const balanceAt = (state: bigint) => scaledPrincipal * (an - state);
  return {
    principal,
    denominator,
    payment: principal * rateNumerator * an,
    advance: (state: bigint) => (state / b) * a,
    opening: bn,
    balanceAt,
    balanceAfter: (count: number) =>
      balanceAt(a ** BigInt(count) * b ** BigInt(term - count)),
  };
}

export const loanSchedule: DomainFunctions["loanSchedule"] = (loan) => {
  const plan = amortization(loan);
  let previousBalance = loan.principal;
  let state = plan.opening;
  let previousPayments = 0n;
  return Array.from({ length: loan.termMonths }, (_, index) => {
    state = plan.advance(state);
    const payments = previousPayments + plan.payment;
    const payment = checkedMoney(
      roundedMinorUnits(payments, plan.denominator) -
        roundedMinorUnits(previousPayments, plan.denominator),
    );
    const balanceAfter = roundMoney(plan.balanceAt(state), plan.denominator);
    const principal = previousBalance - balanceAfter;
    previousBalance = balanceAfter;
    previousPayments = payments;
    return {
      paymentNumber: index + 1,
      payment,
      interest: payment - principal,
      principal,
      balanceAfter,
    };
  });
};

function loanPaymentsMade(
  loan: Loan,
  transactions: Parameters<DomainFunctions["loanSummary"]>[1],
  asOf: Parameters<DomainFunctions["loanSummary"]>[2],
) {
  let paymentsMade = loan.paymentsMadeBeforeTracking;
  for (const transaction of transactions) {
    if (
      transaction.type === "debt-payment" &&
      transaction.toAccountId === loan.accountId &&
      transaction.date <= asOf
    ) {
      paymentsMade += 1;
    }
  }
  if (!Number.isSafeInteger(paymentsMade) || paymentsMade < 0) {
    throw new RangeError("Payments made must be a nonnegative safe integer.");
  }
  return paymentsMade;
}

function loanBalance(
  plan: ReturnType<typeof amortization>,
  loan: Loan,
  paid: number,
): Money {
  const balance = plan.balanceAfter(Math.min(paid, loan.termMonths));
  const remaining =
    balance - minorUnits(loan.extraPrincipalPaid) * plan.denominator;
  return remaining <= 0n ? 0 : roundMoney(remaining, plan.denominator);
}

export const loanSummary: DomainFunctions["loanSummary"] = (
  loan,
  transactions,
  asOf,
) => {
  const plan = amortization(loan);
  const paymentsMade = loanPaymentsMade(loan, transactions, asOf);
  const remainingBalance = loanBalance(plan, loan, paymentsMade);
  const interest =
    plan.payment * BigInt(loan.termMonths) - plan.principal * plan.denominator;
  return {
    monthlyPayment: roundMoney(plan.payment, plan.denominator),
    paymentsMade,
    remainingBalance,
    paidRatio:
      loan.principal === 0
        ? 0
        : checkedMoney(plan.principal - minorUnits(remainingBalance)) /
          loan.principal,
    payoffDate: addCalendarMonths(loan.startDate, loan.termMonths),
    lifetimeInterest: roundMoney(interest, plan.denominator),
  };
};
