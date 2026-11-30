import { useState } from "preact/hooks";
import type { Loan, LocalDate } from "../../contracts/types";
import {
  amountInput,
  dateLabel,
  moneyLabel,
  ratioLabel,
  readAmount,
} from "../../app/format";
import {
  addLoanWithAccount,
  domainFunctions,
  type Mutate,
  type TrackerData,
} from "../../app/storage";
import { Button, EmptyState, Table } from "../ui";
import {
  InputField,
  SelectField,
  integer,
  valueOf,
  type Errors,
} from "./forms";

function percentToFraction(input: string): string | null {
  const match = /^(\d{1,3})(?:\.(\d{1,8}))?$/.exec(input);
  if (!match || Number(input) > 100) return null;
  const digits = String(Number(match[1])).padStart(3, "0") + (match[2] ?? "");
  return `${digits[0]}.${digits.slice(1).replace(/0+$/, "") || "0"}`;
}

function fractionToPercent(input: string) {
  const [whole, fraction = ""] = input.split(".");
  const shifted = Number(`${whole}${fraction.padEnd(2, "0").slice(0, 2)}`);
  const leftover = fraction.slice(2);
  return leftover ? `${shifted}.${leftover}` : String(shifted);
}

export function Loans({
  data,
  today,
  mutate,
}: {
  data: TrackerData;
  today: LocalDate;
  mutate: Mutate;
}) {
  const [editing, setEditing] = useState<Loan | null>(null);
  const accounts = data.accounts.filter(
    ({ id, kind }) =>
      kind === "loan" &&
      !data.demoIds.has(`accounts:${id}`) &&
      (editing
        ? editing.accountId === id
        : !data.loans.some((loan) => loan.accountId === id)),
  );
  const accountTypes = data.settings.accountTypes.filter(
    ({ kind }) => kind === "loan",
  );
  return (
    <div class="tracker-stack">
      <section class="tracker-panel tracker-stack">
        <h2>Loan balances</h2>
        {data.loans.length ? (
          <Table
            caption="Loan balances and schedules"
            rows={data.loans.map((loan) => ({
              loan,
              summary: domainFunctions.loanSummary(
                loan,
                data.transactions,
                today,
              ),
            }))}
            rowKey={({ loan }) => loan.id}
            columns={[
              {
                id: "loan",
                label: "Loan",
                rowHeader: true,
                cell: ({ loan }) =>
                  `${data.accounts.find(({ id }) => id === loan.accountId)?.name ?? "Loan"}${data.demoIds.has(`loans:${loan.id}`) ? " (Demo)" : ""}`,
              },
              {
                id: "monthly",
                label: "Monthly payment",
                numeric: true,
                cell: ({ summary }) =>
                  moneyLabel(summary.monthlyPayment, data.settings),
              },
              {
                id: "paid",
                label: "Payments made",
                numeric: true,
                cell: ({ summary }) => summary.paymentsMade,
              },
              {
                id: "balance",
                label: "Remaining balance",
                numeric: true,
                cell: ({ summary }) => (
                  <span data-testid="loan-balance">
                    {moneyLabel(summary.remainingBalance, data.settings)}
                  </span>
                ),
              },
              {
                id: "progress",
                label: "Paid",
                numeric: true,
                cell: ({ summary }) =>
                  ratioLabel(summary.paidRatio, data.settings.numberLocale),
              },
              {
                id: "payoff",
                label: "Scheduled payoff",
                cell: ({ summary }) =>
                  dateLabel(summary.payoffDate, data.settings),
              },
              {
                id: "interest",
                label: "Interest over term",
                numeric: true,
                cell: ({ summary }) =>
                  moneyLabel(summary.lifetimeInterest, data.settings),
              },
              {
                id: "actions",
                label: "Actions",
                cell: ({ loan }) =>
                  data.demoIds.has(`loans:${loan.id}`) ? (
                    "Demo record"
                  ) : (
                    <div class="tracker-actions">
                      <Button variant="quiet" onClick={() => setEditing(loan)}>
                        Edit loan
                      </Button>
                    </div>
                  ),
              },
            ]}
          />
        ) : (
          <EmptyState
            title="No loans yet"
            description="Record a loan account and add its terms to track its balance."
          />
        )}
      </section>
      {accountTypes.length || accounts.length ? (
        <LoanForm
          accounts={accounts}
          accountTypes={accountTypes}
          loan={editing}
          key={editing?.id ?? "new"}
          today={today}
          mutate={mutate}
          close={() => setEditing(null)}
        />
      ) : (
        <section class="tracker-panel">
          <EmptyState
            title="Set up a loan account type"
            description="Add a Loan account type to create your first loan."
            action={<a href="/app/settings/">Go to Settings</a>}
          />
        </section>
      )}
    </div>
  );
}

function LoanForm({
  accounts,
  accountTypes,
  loan,
  today,
  mutate,
  close,
}: {
  accounts: TrackerData["accounts"];
  accountTypes: TrackerData["settings"]["accountTypes"];
  loan: Loan | null;
  today: LocalDate;
  mutate: Mutate;
  close: () => void;
}) {
  const [accountId, setAccountId] = useState(
    loan?.accountId ?? (accountTypes.length ? "" : (accounts[0]?.id ?? "")),
  );
  const newAccount = accountId === "";
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  return (
    <form
      class="tracker-panel tracker-stack"
      data-testid="loan-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const accountTypeId = valueOf(fields, "accountType");
        const accountName = valueOf(fields, "accountName");
        const openingBalance = readAmount(valueOf(fields, "openingBalance"));
        const principal = readAmount(valueOf(fields, "principal"));
        const rate = percentToFraction(valueOf(fields, "rate"));
        const term = integer(valueOf(fields, "term"), 1, 1200);
        const date = valueOf(fields, "date");
        const prior = integer(valueOf(fields, "prior"), 0, term ?? 1200);
        const extra = readAmount(valueOf(fields, "extra"));
        const issues: Errors = {};
        if (newAccount) {
          if (!accountName) issues.accountName = "Enter an account name.";
          if (!accountTypes.some(({ id }) => id === accountTypeId))
            issues.accountType = "Choose a loan account type.";
          if (openingBalance === null || openingBalance < 0)
            issues.openingBalance = "Enter zero or a positive opening balance.";
        } else if (!accounts.some(({ id }) => id === accountId))
          issues.account = "Choose a loan account.";
        if (principal === null || principal <= 0)
          issues.principal = "Enter a positive principal amount.";
        if (rate === null) issues.rate = "Enter a percentage from 0 to 100.";
        if (term === null) issues.term = "Enter a term from 1 to 1,200 months.";
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000"))
          issues.date = "Enter a valid date.";
        if (prior === null)
          issues.prior = "Enter zero or a payment count within the term.";
        if (extra === null || extra < 0)
          issues.extra = "Enter zero or a positive amount.";
        setErrors(issues);
        if (Object.keys(issues).length) return;
        setSaving(true);
        const linkedId = accountId || crypto.randomUUID();
        const terms: Loan = {
          id: loan?.id ?? crypto.randomUUID(),
          accountId: linkedId,
          principal: principal!,
          annualRate: rate!,
          termMonths: term!,
          startDate: date as LocalDate,
          paymentsMadeBeforeTracking: prior!,
          extraPrincipalPaid: extra!,
        };
        const ok = await mutate(
          (repo) =>
            newAccount
              ? addLoanWithAccount(
                  repo,
                  {
                    id: linkedId,
                    name: accountName,
                    accountTypeId,
                    openingBalance: openingBalance!,
                    kind: "loan",
                  },
                  terms,
                )
              : repo.loans.put(terms),
          loan ? "Loan terms updated." : "Loan added.",
        );
        setSaving(false);
        if (ok) {
          if (loan) close();
          else {
            form.reset();
            setAccountId(
              accountTypes.length
                ? ""
                : (accounts.find(({ id }) => id !== linkedId)?.id ?? ""),
            );
          }
        }
      }}
    >
      <h2>{loan ? "Edit loan terms" : "Add a loan"}</h2>
      <div class="tracker-form-fields">
        <SelectField
          name="account"
          label="Loan account"
          value={accountId}
          onChange={setAccountId}
          errors={errors}
          testId="loan-account"
        >
          {!loan && !!accountTypes.length && (
            <option value="">Create a loan account</option>
          )}
          {accounts.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        {newAccount && (
          <>
            <InputField
              name="accountName"
              label="Loan account name"
              errors={errors}
              required
              maxLength={120}
              testId="loan-account-name"
            />
            <SelectField
              name="accountType"
              label="Loan account type"
              initial={accountTypes[0]?.id}
              errors={errors}
              required
              testId="loan-account-type"
            >
              {accountTypes.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </SelectField>
            <InputField
              name="openingBalance"
              kind="money"
              label="Loan opening balance"
              initial="0.00"
              errors={errors}
              required
              testId="loan-opening-balance"
            />
          </>
        )}
        <InputField
          name="principal"
          kind="money"
          label="Principal"
          initial={loan ? amountInput(loan.principal) : undefined}
          errors={errors}
          required
          testId="loan-principal"
        />
        <InputField
          name="rate"
          label="Annual interest rate (%)"
          initial={loan ? fractionToPercent(loan.annualRate) : "0"}
          errors={errors}
          required
          testId="loan-rate"
        />
        <InputField
          name="term"
          label="Term in months"
          initial={loan ? String(loan.termMonths) : undefined}
          errors={errors}
          required
          testId="loan-term"
        />
        <InputField
          name="date"
          label="Start date"
          kind="date"
          initial={loan?.startDate ?? today}
          errors={errors}
          required
          testId="loan-start-date"
        />
        <InputField
          name="prior"
          label="Payments before tracking"
          initial={String(loan?.paymentsMadeBeforeTracking ?? 0)}
          errors={errors}
          required
          testId="loan-prior-payments"
        />
        <InputField
          name="extra"
          label="Extra principal paid"
          kind="money"
          initial={amountInput(loan?.extraPrincipalPaid ?? 0)}
          errors={errors}
          required
          testId="loan-extra-principal"
        />
      </div>
      <div class="tracker-actions">
        <Button
          type="submit"
          variant="primary"
          disabled={saving}
          data-testid="save-loan"
        >
          Save loan terms
        </Button>
        {loan && <Button onClick={close}>Cancel</Button>}
      </div>
    </form>
  );
}
