import { useState } from "preact/hooks";
import type { Account, LocalDate } from "../../contracts/types";
import { amountInput, moneyLabel, readAmount } from "../../app/format";
import {
  domainFunctions,
  ledgerFrom,
  missingLoanTerms,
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

export function Accounts({
  data,
  today,
  mutate,
}: {
  data: TrackerData;
  today: LocalDate;
  mutate: Mutate;
}) {
  const [editing, setEditing] = useState<Account | null>(null);
  return (
    <div class="tracker-stack">
      <section class="tracker-panel tracker-stack">
        <h2>Your accounts</h2>
        {data.accounts.length ? (
          <Table
            caption="Account balances"
            rows={data.accounts}
            rowKey={(account) => account.id}
            columns={[
              {
                id: "name",
                label: "Account",
                rowHeader: true,
                cell: (account) => (
                  <span data-testid="account-row-name">
                    {account.name}
                    {data.demoIds.has(`accounts:${account.id}`)
                      ? " (Demo)"
                      : ""}
                  </span>
                ),
              },
              {
                id: "type",
                label: "Type",
                cell: (account) =>
                  data.settings.accountTypes.find(
                    (type) => type.id === account.accountTypeId,
                  )?.label ?? account.kind,
              },
              {
                id: "balance",
                label: "Balance",
                numeric: true,
                cell: (account) =>
                  missingLoanTerms(account, data.loans) ? (
                    <a href="/app/loans/" data-testid="loan-needs-terms">
                      Add loan terms
                    </a>
                  ) : (
                    <span data-testid="account-balance">
                      {moneyLabel(
                        domainFunctions.accountBalance(
                          account,
                          ledgerFrom(data),
                          today,
                        ),
                        data.settings,
                      )}
                    </span>
                  ),
              },
              {
                id: "actions",
                label: "Actions",
                cell: (account) =>
                  data.demoIds.has(`accounts:${account.id}`) ? (
                    "Demo record"
                  ) : (
                    <div class="tracker-actions">
                      <Button
                        variant="quiet"
                        onClick={() => setEditing(account)}
                        aria-label={`Edit ${account.name}`}
                      >
                        Edit
                      </Button>
                      {(account.kind !== "loan" ||
                        missingLoanTerms(account, data.loans)) && (
                        <Button
                          variant="quiet"
                          onClick={() => {
                            void mutate(
                              (repo) => repo.accounts.remove(account.id),
                              "Account deleted.",
                              (repo) => repo.accounts.put(account),
                            ).then((ok) => {
                              if (ok && editing?.id === account.id)
                                setEditing(null);
                            });
                          }}
                          aria-label={`Delete ${account.name}`}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  ),
              },
            ]}
          />
        ) : (
          <EmptyState
            title="No accounts yet"
            description="Start with an account or cash balance you want to track."
          />
        )}
      </section>
      <AccountForm
        key={editing?.id ?? "new"}
        data={data}
        account={editing}
        mutate={mutate}
        close={() => setEditing(null)}
      />
    </div>
  );
}

function AccountForm({
  data,
  account,
  mutate,
  close,
}: {
  data: TrackerData;
  account: Account | null;
  mutate: Mutate;
  close: () => void;
}) {
  const [typeId, setTypeId] = useState(
    account?.accountTypeId ?? data.settings.accountTypes[0]?.id ?? "",
  );
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const type = data.settings.accountTypes.find((item) => item.id === typeId);
  const requiresLoanCreation =
    type?.kind === "loan" && account?.kind !== "loan";

  return (
    <form
      class="tracker-panel tracker-stack"
      data-testid="account-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        if (requiresLoanCreation) return;
        const form = event.currentTarget;
        const fields = new FormData(form);
        const name = valueOf(fields, "name");
        const openingBalance = readAmount(valueOf(fields, "openingBalance"));
        const creditLimit = readAmount(valueOf(fields, "creditLimit"));
        const dueDay = integer(valueOf(fields, "dueDay"), 1, 31);
        const issues: Errors = {};
        if (!name) issues.name = "Enter an account name.";
        if (!type) issues.type = "Choose an account type.";
        if (openingBalance === null)
          issues.openingBalance =
            "Enter an amount with up to two decimal places.";
        if (
          (type?.kind === "credit-card" || type?.kind === "loan") &&
          openingBalance !== null &&
          openingBalance < 0
        )
          issues.openingBalance = "Enter zero or a positive opening balance.";
        if (type?.kind === "credit-card") {
          if (creditLimit === null || creditLimit <= 0)
            issues.creditLimit = "Enter a positive credit limit.";
          if (dueDay === null) issues.dueDay = "Enter a day from 1 to 31.";
        }
        setErrors(issues);
        if (Object.keys(issues).length || !type || openingBalance === null)
          return;
        const base = {
          id: account?.id ?? crypto.randomUUID(),
          name,
          accountTypeId: type.id,
          openingBalance,
        };
        const next: Account =
          type.kind === "credit-card"
            ? {
                ...base,
                kind: type.kind,
                creditLimit: creditLimit!,
                dueDay: dueDay!,
              }
            : { ...base, kind: type.kind };
        setSaving(true);
        const ok = await mutate(
          (repo) => repo.accounts.put(next),
          account ? "Account updated." : "Account added.",
        );
        setSaving(false);
        if (ok) {
          if (account) close();
          else form.reset();
        }
      }}
    >
      <h2>{account ? "Edit account" : "Add an account"}</h2>
      <div class="tracker-form-fields">
        <InputField
          name="name"
          label="Account name"
          initial={account?.name}
          errors={errors}
          required
          maxLength={120}
          testId="account-name"
        />
        <SelectField
          name="type"
          label="Account type"
          value={typeId}
          onChange={setTypeId}
          errors={errors}
          required
          testId="account-type"
        >
          {data.settings.accountTypes
            .filter(
              ({ kind }) =>
                !account ||
                (account.kind === "loan" ? kind === "loan" : kind !== "loan"),
            )
            .map((item) => (
              <option value={item.id} key={item.id}>
                {item.label}
              </option>
            ))}
        </SelectField>
        {!requiresLoanCreation && (
          <InputField
            name="openingBalance"
            kind="money"
            label="Opening balance"
            initial={amountInput(account?.openingBalance ?? 0)}
            errors={errors}
            required
            testId="account-opening-balance"
          />
        )}
        {type?.kind === "credit-card" && (
          <>
            <InputField
              name="creditLimit"
              kind="money"
              label="Credit limit"
              initial={
                account?.kind === "credit-card"
                  ? amountInput(account.creditLimit)
                  : undefined
              }
              errors={errors}
              required
              testId="account-credit-limit"
            />
            <InputField
              name="dueDay"
              label="Due day of month"
              initial={
                account?.kind === "credit-card"
                  ? String(account.dueDay)
                  : undefined
              }
              errors={errors}
              required
              testId="account-due-day"
            />
          </>
        )}
      </div>
      <div class="tracker-actions">
        {requiresLoanCreation ? (
          <p>
            Loan accounts and terms are saved together.{" "}
            <a href="/app/loans/" data-testid="add-loan-link">
              Go to Loans to add a loan account
            </a>
            .
          </p>
        ) : (
          <Button
            variant="primary"
            type="submit"
            disabled={saving}
            data-testid="save-account"
          >
            {account ? "Save account" : "Add account"}
          </Button>
        )}
        {account && <Button onClick={close}>Cancel</Button>}
      </div>
    </form>
  );
}
