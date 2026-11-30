import { useState } from "preact/hooks";
import type {
  BudgetLine,
  LocalDate,
  MonthKey,
  SavingsGoal,
} from "../../contracts/types";
import {
  amountInput,
  dateLabel,
  moneyLabel,
  monthOf,
  ratioLabel,
  readAmount,
} from "../../app/format";
import {
  domainFunctions,
  ledgerFrom,
  type Mutate,
  type TrackerData,
} from "../../app/storage";
import { Button, EmptyState, Table } from "../ui";
import { BudgetChart, MonthField } from "./Dashboard";
import { type Errors, InputField, SelectField, valueOf } from "./forms";

type Props = { data: TrackerData; today: LocalDate; mutate: Mutate };

export function Budget({ data, today, mutate }: Props) {
  const [month, setMonth] = useState<MonthKey>(monthOf(today));
  const [editing, setEditing] = useState<BudgetLine | null>(null);
  const rows = domainFunctions.dashboardSummary(
    month,
    ledgerFrom(data),
    data.budgets,
    data.settings,
    today,
  ).budget;
  const categories = data.settings.categories.filter(
    (row) =>
      row.kind === "expense" &&
      (!row.archived || row.id === editing?.categoryId),
  );
  return (
    <div class="tracker-stack">
      <section class="tracker-panel tracker-stack">
        <h2>Monthly category budgets</h2>
        <MonthField month={month} onChange={setMonth} />
        <p>
          The budget period starts on day {data.settings.budgetPeriodStartDay},
          or the last day of a shorter month.
        </p>
        {rows.length ? (
          <Table
            caption="Budget and spending by category"
            rows={rows}
            rowKey={(row) => row.categoryId}
            columns={[
              {
                id: "name",
                label: "Category",
                rowHeader: true,
                cell: (row) =>
                  data.settings.categories.find(
                    ({ id }) => id === row.categoryId,
                  )?.name ?? "Category",
              },
              {
                id: "budget",
                label: "Budget",
                numeric: true,
                cell: (row) => moneyLabel(row.budget, data.settings),
              },
              {
                id: "actual",
                label: "Actual",
                numeric: true,
                cell: (row) => moneyLabel(row.actual, data.settings),
              },
              {
                id: "remaining",
                label: "Remaining",
                numeric: true,
                cell: (row) => moneyLabel(row.remaining, data.settings),
              },
              {
                id: "used",
                label: "Used",
                numeric: true,
                cell: (row) =>
                  ratioLabel(row.usedRatio, data.settings.numberLocale),
              },
              {
                id: "status",
                label: "Status",
                cell: (row) => (
                  <span data-testid="budget-status">
                    {row.overBudget ? "Over" : "OK"}
                  </span>
                ),
              },
              {
                id: "actions",
                label: "Actions",
                cell: (row) => {
                  const line = data.budgets.find(
                    ({ categoryId }) => categoryId === row.categoryId,
                  );
                  if (!line) return "—";
                  if (data.demoIds.has(`budgets:${line.id}`))
                    return "Demo record";
                  return (
                    <div class="tracker-actions">
                      <Button variant="quiet" onClick={() => setEditing(line)}>
                        Edit budget
                      </Button>
                      <Button
                        variant="quiet"
                        onClick={() =>
                          void mutate(
                            (repo) => repo.budgets.remove(line.id),
                            "Budget deleted.",
                            (repo) => repo.budgets.put(line),
                          ).then((ok) => {
                            if (ok && editing?.id === line.id) setEditing(null);
                          })
                        }
                      >
                        Delete budget
                      </Button>
                    </div>
                  );
                },
              },
            ]}
          />
        ) : (
          <EmptyState
            title="No budgets yet"
            description="Choose an expense category and set a monthly amount."
          />
        )}
      </section>
      <section class="tracker-panel">
        <BudgetChart data={data} month={month} today={today} />
      </section>
      {categories.length ? (
        <BudgetForm
          key={editing?.id ?? "new"}
          categories={categories}
          data={data}
          line={editing}
          mutate={mutate}
          close={() => setEditing(null)}
        />
      ) : (
        <section class="tracker-panel">
          <EmptyState
            title="Add an expense category"
            description="An active expense category is needed before you can set its budget."
            action={<a href="/app/settings/">Go to Settings</a>}
          />
        </section>
      )}
    </div>
  );
}

function BudgetForm({
  categories,
  data,
  line,
  mutate,
  close,
}: {
  categories: TrackerData["settings"]["categories"];
  data: TrackerData;
  line: BudgetLine | null;
  mutate: Mutate;
  close: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  return (
    <form
      class="tracker-panel tracker-stack"
      data-testid="budget-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const categoryId = valueOf(fields, "category");
        const monthlyAmount = readAmount(valueOf(fields, "amount"));
        const existing = data.budgets.find(
          (row) => row.categoryId === categoryId,
        );
        const issues: Errors = {};
        if (!categories.some(({ id }) => id === categoryId))
          issues.category = "Choose an expense category.";
        if (existing && existing.id !== line?.id)
          issues.category =
            "This category already has a budget. Edit that row instead.";
        if (monthlyAmount === null || monthlyAmount < 0)
          issues.amount = "Enter zero or a positive amount.";
        setErrors(issues);
        if (Object.keys(issues).length || monthlyAmount === null) return;
        setSaving(true);
        const ok = await mutate(
          (repo) =>
            repo.budgets.put({
              id: line?.id ?? crypto.randomUUID(),
              categoryId,
              monthlyAmount,
            }),
          "Budget saved.",
        );
        setSaving(false);
        if (ok) {
          if (line) close();
          else form.reset();
        }
      }}
    >
      <h2>{line ? "Edit monthly budget" : "Set a monthly budget"}</h2>
      <div class="tracker-form-fields">
        <SelectField
          name="category"
          label="Expense category"
          initial={line?.categoryId ?? ""}
          errors={errors}
          required
          testId="budget-category"
        >
          <option value="">Choose category</option>
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <InputField
          name="amount"
          kind="money"
          label="Monthly budget"
          initial={line ? amountInput(line.monthlyAmount) : undefined}
          errors={errors}
          required
          testId="budget-amount"
        />
      </div>
      <div class="tracker-actions">
        <Button
          type="submit"
          variant="primary"
          disabled={saving}
          data-testid="save-budget"
        >
          Save budget
        </Button>
        {line && <Button onClick={close}>Cancel</Button>}
      </div>
    </form>
  );
}

export function Goals({ data, today, mutate }: Props) {
  const [editing, setEditing] = useState<SavingsGoal | null>(null);
  const ledger = ledgerFrom(data);
  const names = new Map(data.accounts.map(({ id, name }) => [id, name]));
  return (
    <div class="tracker-stack">
      <section class="tracker-panel tracker-stack">
        <h2>Goal progress</h2>
        {data.goals.length ? (
          <Table
            caption="Savings goals"
            rows={data.goals.map((goal) => {
              const account = data.accounts.find(
                ({ id }) => id === goal.linkedAccountId,
              );
              const saved = account
                ? Math.max(
                    0,
                    domainFunctions.accountBalance(account, ledger, today),
                  )
                : 0;
              return {
                goal,
                progress: domainFunctions.goalProgress(goal, saved, today),
              };
            })}
            rowKey={({ goal }) => goal.id}
            columns={[
              {
                id: "name",
                label: "Goal",
                rowHeader: true,
                cell: ({ goal }) =>
                  `${goal.name}${data.demoIds.has(`goals:${goal.id}`) ? " (Demo)" : ""}`,
              },
              {
                id: "source",
                label: "Linked account",
                cell: ({ goal }) =>
                  names.get(goal.linkedAccountId ?? "") ?? "None",
              },
              {
                id: "target",
                label: "Target",
                numeric: true,
                cell: ({ goal }) =>
                  moneyLabel(goal.targetAmount, data.settings),
              },
              {
                id: "date",
                label: "Target date",
                cell: ({ goal }) =>
                  goal.targetDate
                    ? dateLabel(goal.targetDate, data.settings)
                    : "—",
              },
              {
                id: "progress",
                label: "Progress",
                numeric: true,
                cell: ({ progress }) =>
                  ratioLabel(
                    progress.progressRatio,
                    data.settings.numberLocale,
                  ),
              },
              {
                id: "remaining",
                label: "Remaining",
                numeric: true,
                cell: ({ progress }) =>
                  moneyLabel(progress.remaining, data.settings),
              },
              {
                id: "required",
                label: "Monthly contribution",
                numeric: true,
                cell: ({ progress }) =>
                  progress.requiredMonthlyAmount === null
                    ? "—"
                    : moneyLabel(progress.requiredMonthlyAmount, data.settings),
              },
              {
                id: "actions",
                label: "Actions",
                cell: ({ goal }) =>
                  data.demoIds.has(`goals:${goal.id}`) ? (
                    "Demo record"
                  ) : (
                    <div class="tracker-actions">
                      <Button variant="quiet" onClick={() => setEditing(goal)}>
                        Edit goal
                      </Button>
                      <Button
                        variant="quiet"
                        onClick={() =>
                          void mutate(
                            (repo) => repo.goals.remove(goal.id),
                            "Goal deleted.",
                            (repo) => repo.goals.put(goal),
                          ).then((ok) => {
                            if (ok && editing?.id === goal.id) setEditing(null);
                          })
                        }
                      >
                        Delete goal
                      </Button>
                    </div>
                  ),
              },
            ]}
          />
        ) : (
          <EmptyState
            title="No savings goals yet"
            description="Set a target for something you’re saving toward."
          />
        )}
      </section>
      <GoalForm
        key={editing?.id ?? "new"}
        goal={editing}
        data={data}
        mutate={mutate}
        close={() => setEditing(null)}
      />
    </div>
  );
}

function GoalForm({
  goal,
  data,
  mutate,
  close,
}: {
  goal: SavingsGoal | null;
  data: TrackerData;
  mutate: Mutate;
  close: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const accounts = data.accounts.filter(
    ({ id, kind }) => kind === "savings" && !data.demoIds.has(`accounts:${id}`),
  );
  return (
    <form
      class="tracker-panel tracker-stack"
      data-testid="goal-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const name = valueOf(fields, "name");
        const targetAmount = readAmount(valueOf(fields, "target"));
        const date = valueOf(fields, "date");
        const account = valueOf(fields, "account");
        const issues: Errors = {};
        if (!name) issues.name = "Enter a goal name.";
        if (targetAmount === null || targetAmount <= 0)
          issues.target = "Enter a positive target amount.";
        if (
          date &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000"))
        )
          issues.date = "Enter a valid target date.";
        if (account && !accounts.some(({ id }) => id === account))
          issues.account = "Choose a savings account.";
        setErrors(issues);
        if (Object.keys(issues).length || targetAmount === null) return;
        setSaving(true);
        const ok = await mutate(
          (repo) =>
            repo.goals.put({
              id: goal?.id ?? crypto.randomUUID(),
              name,
              targetAmount,
              targetDate: date ? (date as LocalDate) : null,
              linkedAccountId: account || null,
            }),
          "Goal saved.",
        );
        setSaving(false);
        if (ok) {
          if (goal) close();
          else form.reset();
        }
      }}
    >
      <h2>{goal ? "Edit savings goal" : "Add a savings goal"}</h2>
      <div class="tracker-form-fields">
        <InputField
          name="name"
          label="Goal name"
          initial={goal?.name}
          errors={errors}
          required
          maxLength={120}
          testId="goal-name"
        />
        <InputField
          name="target"
          kind="money"
          label="Target amount"
          initial={goal ? amountInput(goal.targetAmount) : undefined}
          errors={errors}
          required
          testId="goal-target"
        />
        <InputField
          name="date"
          kind="date"
          label="Target date"
          initial={goal?.targetDate ?? undefined}
          errors={errors}
          testId="goal-target-date"
        />
        <SelectField
          name="account"
          label="Linked savings account"
          initial={goal?.linkedAccountId ?? ""}
          errors={errors}
          hint="Progress is based on the account balance when linked."
          testId="goal-account"
        >
          <option value="">No linked account</option>
          {accounts.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
      </div>
      <div class="tracker-actions">
        <Button
          type="submit"
          variant="primary"
          disabled={saving}
          data-testid="save-goal"
        >
          Save goal
        </Button>
        {goal && <Button onClick={close}>Cancel</Button>}
      </div>
    </form>
  );
}
