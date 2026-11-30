import { useState } from "preact/hooks";
import type { LocalDate, Transaction } from "../../contracts/types";
import {
  amountInput,
  dateLabel,
  moneyLabel,
  readAmount,
} from "../../app/format";
import {
  missingLoanTerms,
  type Mutate,
  type TrackerData,
} from "../../app/storage";
import {
  Button,
  Checkbox,
  EmptyState,
  Field,
  Select,
  Table,
  TextInput,
} from "../ui";
import { InputField, SelectField, valueOf, type Errors } from "./forms";

const types = {
  income: "Income",
  expense: "Expense",
  transfer: "Transfer",
  "debt-payment": "Debt Payment",
} as const;

export function Transactions({
  data,
  today,
  mutate,
}: {
  data: TrackerData;
  today: LocalDate;
  mutate: Mutate;
}) {
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [lastAccount, setLastAccount] = useState<string>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const names = new Map(data.accounts.map(({ id, name }) => [id, name]));
  const categories = new Map(
    data.settings.categories.map(({ id, name }) => [id, name]),
  );
  const results = [...data.transactions]
    .filter(
      (item) =>
        (!filter || item.type === filter) &&
        [
          item.description,
          names.get(item.accountId),
          categories.get(item.categoryId ?? ""),
        ].some((field) =>
          field
            ?.toLocaleLowerCase()
            .includes(search.trim().toLocaleLowerCase()),
        ),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const marked = results.filter(
    (item) =>
      selected.has(item.id) && !data.demoIds.has(`transactions:${item.id}`),
  );
  const accounts = data.accounts.filter(
    (account) =>
      !data.demoIds.has(`accounts:${account.id}`) &&
      (!missingLoanTerms(account, data.loans) ||
        account.id === editing?.accountId ||
        account.id === editing?.toAccountId),
  );

  async function remove(items: readonly Transaction[]) {
    setBusy(true);
    const removed: Transaction[] = [];
    try {
      await mutate(
        async (repo) => {
          for (const item of items) {
            try {
              await repo.transactions.remove(item.id);
              removed.push(item);
            } catch (error) {
              if (!removed.length) throw error;
              break;
            }
          }
        },
        () =>
          removed.length === items.length
            ? items.length === 1
              ? "Transaction deleted."
              : `${removed.length} transactions deleted.`
            : `${removed.length} of ${items.length} transactions deleted. Review and retry the remaining records.`,
        (repo) => repo.importTransactions(removed),
      );
      setSelected(
        (current) =>
          new Set(
            [...current].filter(
              (id) => !removed.some((item) => item.id === id),
            ),
          ),
      );
      if (removed.some(({ id }) => id === editing?.id)) setEditing(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div class="tracker-stack">
      {accounts.length ? (
        <TransactionForm
          key={editing?.id ?? "new"}
          data={data}
          today={today}
          accounts={accounts}
          transaction={editing}
          lastAccount={lastAccount}
          mutate={mutate}
          afterSave={(account) => {
            setLastAccount(account);
            setEditing(null);
          }}
          cancel={() => setEditing(null)}
        />
      ) : (
        <section class="tracker-panel">
          <EmptyState
            title="Add an account before recording transactions"
            description="Demo accounts are for exploring the tracker. Your transactions use your own accounts."
            action={<a href="/app/accounts/">Go to Accounts</a>}
          />
        </section>
      )}
      <section class="tracker-panel tracker-stack">
        <h2>Transaction history</h2>
        {data.transactions.length ? (
          <>
            <div class="tracker-form-fields">
              <Field label="Search transactions">
                {(binding) => (
                  <TextInput
                    {...binding}
                    value={search}
                    onInput={(event) => setSearch(event.currentTarget.value)}
                  />
                )}
              </Field>
              <Field label="Filter by type">
                {(binding) => (
                  <Select
                    {...binding}
                    value={filter}
                    onChange={(event) => setFilter(event.currentTarget.value)}
                  >
                    <option value="">All types</option>
                    {Object.entries(types).map(([id, name]) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            {!!marked.length && (
              <Button onClick={() => void remove(marked)} disabled={busy}>
                Delete selected ({marked.length})
              </Button>
            )}
            <Table
              caption="Recorded transactions"
              rows={results}
              rowKey={(item) => item.id}
              emptyMessage="No transactions match these filters."
              columns={[
                {
                  id: "select",
                  label: "Select",
                  cell: (item) =>
                    data.demoIds.has(`transactions:${item.id}`) ? (
                      "—"
                    ) : (
                      <Checkbox
                        label={`Select ${item.description}`}
                        checked={selected.has(item.id)}
                        onChange={(event) => {
                          const checked = event.currentTarget.checked;
                          setSelected((current) => {
                            const next = new Set(current);
                            if (checked) next.add(item.id);
                            else next.delete(item.id);
                            return next;
                          });
                        }}
                      />
                    ),
                },
                {
                  id: "date",
                  label: "Date",
                  cell: (item) => dateLabel(item.date, data.settings),
                },
                {
                  id: "description",
                  label: "Description",
                  rowHeader: true,
                  cell: (item) => (
                    <span data-testid="transaction-row-description">
                      {item.description}
                      {data.demoIds.has(`transactions:${item.id}`)
                        ? " (Demo)"
                        : ""}
                    </span>
                  ),
                },
                { id: "type", label: "Type", cell: (item) => types[item.type] },
                {
                  id: "account",
                  label: "Account",
                  cell: (item) => names.get(item.accountId) ?? "—",
                },
                {
                  id: "to",
                  label: "To account",
                  cell: (item) => names.get(item.toAccountId ?? "") ?? "—",
                },
                {
                  id: "category",
                  label: "Category",
                  cell: (item) => categories.get(item.categoryId ?? "") ?? "—",
                },
                {
                  id: "amount",
                  label: "Amount",
                  numeric: true,
                  cell: (item) => moneyLabel(item.amount, data.settings),
                },
                {
                  id: "actions",
                  label: "Actions",
                  cell: (item) =>
                    data.demoIds.has(`transactions:${item.id}`) ? (
                      "Demo record"
                    ) : (
                      <div class="tracker-actions">
                        <Button
                          variant="quiet"
                          onClick={() => {
                            setEditing(item);
                            requestAnimationFrame(() =>
                              document
                                .querySelector<HTMLInputElement>(
                                  '[data-testid="transaction-description"]',
                                )
                                ?.focus(),
                            );
                          }}
                          aria-label={`Edit ${item.description}`}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="quiet"
                          onClick={() => void remove([item])}
                          aria-label={`Delete ${item.description}`}
                          disabled={busy}
                        >
                          Delete
                        </Button>
                      </div>
                    ),
                },
              ]}
            />
          </>
        ) : (
          <EmptyState
            title="No transactions yet"
            description="Income, spending, transfers, and debt payments will appear here."
          />
        )}
      </section>
    </div>
  );
}

function TransactionForm({
  data,
  today,
  accounts,
  transaction,
  lastAccount,
  mutate,
  afterSave,
  cancel,
}: {
  data: TrackerData;
  today: LocalDate;
  accounts: TrackerData["accounts"];
  transaction: Transaction | null;
  lastAccount?: string;
  mutate: Mutate;
  afterSave: (account: string) => void;
  cancel: () => void;
}) {
  const [type, setType] = useState<Transaction["type"]>(
    transaction?.type ?? "expense",
  );
  const [accountId, setAccountId] = useState(
    transaction?.accountId ?? lastAccount ?? accounts[0]?.id ?? "",
  );
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? "");
  const [toAccountId, setToAccountId] = useState(
    transaction?.toAccountId ?? "",
  );
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const usesCategory = type === "income" || type === "expense";
  const destinations = accounts.filter((account) => account.id !== accountId);
  const categories = data.settings.categories.filter(
    (item) =>
      item.kind === type &&
      (!item.archived || transaction?.categoryId === item.id),
  );

  return (
    <form
      class="tracker-panel tracker-stack"
      data-testid="transaction-form"
      noValidate
      onKeyDown={(event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
          event.preventDefault();
          if (!saving) event.currentTarget.requestSubmit();
        }
      }}
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const description = valueOf(fields, "description");
        const date = valueOf(fields, "date");
        const amount = readAmount(valueOf(fields, "amount"));
        const issues: Errors = {};
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000"))
          issues.date = "Enter a valid date.";
        if (!description) issues.description = "Enter a description.";
        if (!accounts.some(({ id }) => id === accountId))
          issues.account = "Choose an account.";
        if (amount === null || amount <= 0)
          issues.amount =
            "Enter a positive amount with up to two decimal places.";
        if (usesCategory && !categories.some(({ id }) => id === categoryId))
          issues.category = "Choose a matching category.";
        if (!usesCategory && !destinations.some(({ id }) => id === toAccountId))
          issues.toAccount = "Choose a different destination account.";
        setErrors(issues);
        if (Object.keys(issues).length || amount === null) return;
        const base = {
          id: transaction?.id ?? crypto.randomUUID(),
          date: date as LocalDate,
          description,
          amount,
          accountId,
        };
        const next: Transaction =
          type === "income" || type === "expense"
            ? { ...base, type, categoryId }
            : { ...base, type, categoryId: null, toAccountId };
        setSaving(true);
        const ok = await mutate(
          (repo) => repo.transactions.put(next),
          transaction ? "Transaction updated." : "Transaction added.",
        );
        setSaving(false);
        if (ok) {
          if (!transaction) {
            form.querySelector<HTMLInputElement>(
              '[name="description"]',
            )!.value = "";
            form.querySelector<HTMLInputElement>('[name="amount"]')!.value = "";
            form
              .querySelector<HTMLInputElement>('[name="description"]')
              ?.focus();
          }
          afterSave(accountId);
        }
      }}
    >
      <h2>{transaction ? "Edit transaction" : "Quick add transaction"}</h2>
      <p>
        Press Tab to move through the form. Press Ctrl+Enter or Command+Enter to
        save.
      </p>
      <div class="tracker-form-fields">
        <InputField
          name="date"
          kind="date"
          label="Date"
          initial={transaction?.date ?? today}
          required
          errors={errors}
          testId="transaction-date"
        />
        <InputField
          name="description"
          label="Description"
          initial={transaction?.description}
          required
          errors={errors}
          maxLength={240}
          testId="transaction-description"
        />
        <SelectField
          name="type"
          label="Transaction type"
          required
          value={type}
          onChange={(value) => {
            setType(value as Transaction["type"]);
            setCategoryId("");
            setToAccountId("");
          }}
          testId="transaction-type"
        >
          {Object.entries(types).map(([id, name]) => (
            <option value={id} key={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="account"
          label={usesCategory ? "Account" : "From account"}
          required
          errors={errors}
          value={accountId}
          onChange={(value) => {
            setAccountId(value);
            if (toAccountId === value) setToAccountId("");
          }}
          testId="transaction-account"
        >
          <option value="">Choose account</option>
          {accounts.map((account) => (
            <option value={account.id} key={account.id}>
              {account.name}
            </option>
          ))}
        </SelectField>
        {usesCategory ? (
          <SelectField
            name="category"
            label="Category"
            required
            errors={errors}
            value={categoryId}
            onChange={setCategoryId}
            testId="transaction-category"
          >
            <option value="">Choose category</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
                {category.archived ? " (Archived)" : ""}
              </option>
            ))}
          </SelectField>
        ) : (
          <SelectField
            name="toAccount"
            label="To account"
            required
            errors={errors}
            value={toAccountId}
            onChange={setToAccountId}
            testId="transaction-to-account"
          >
            <option value="">Choose destination</option>
            {destinations.map((account) => (
              <option value={account.id} key={account.id}>
                {account.name}
              </option>
            ))}
          </SelectField>
        )}
        <InputField
          name="amount"
          kind="money"
          label="Amount"
          initial={transaction ? amountInput(transaction.amount) : undefined}
          required
          errors={errors}
          testId="transaction-amount"
        />
      </div>
      <div class="tracker-actions">
        <Button
          variant="primary"
          type="submit"
          disabled={saving}
          data-testid="save-transaction"
        >
          Save transaction
        </Button>
        {transaction && <Button onClick={cancel}>Cancel</Button>}
      </div>
    </form>
  );
}
