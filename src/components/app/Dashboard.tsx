import { useState } from "preact/hooks";
import type { LocalDate, MonthKey, Settings } from "../../contracts/types";
import {
  moneyLabel,
  monthLabel,
  monthOf,
  ratioLabel,
  validMonth,
} from "../../app/format";
import {
  domainFunctions,
  ledgerFrom,
  type Mutate,
  type TrackerData,
} from "../../app/storage";
import { Button, ChartShell, EmptyState, Field, Table } from "../ui";

type Metric = { label: string; value: string; testId?: string };

export function Metrics({ values }: { values: readonly Metric[] }) {
  return (
    <dl class="tracker-metrics">
      {values.map(({ label, value, testId }) => (
        <div key={label} class="tracker-metric">
          <dt>{label}</dt>
          <dd class="money" data-testid={testId}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function MonthField({
  month,
  onChange,
}: {
  month: MonthKey;
  onChange: (value: MonthKey) => void;
}) {
  return (
    <Field label="Month">
      {(binding) => (
        <input
          {...binding}
          class="ui-input"
          type="month"
          value={month}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (validMonth(value)) onChange(value);
            else event.currentTarget.value = month;
          }}
          data-testid="selected-month"
        />
      )}
    </Field>
  );
}

export function BudgetChart({
  data,
  today,
  month,
}: {
  data: TrackerData;
  today: LocalDate;
  month: MonthKey;
}) {
  const rows = domainFunctions.dashboardSummary(
    month,
    ledgerFrom(data),
    data.budgets,
    data.settings,
    today,
  ).budget;
  const title = "Budget vs actual";
  const summary = `Spending and planned amounts for the budget period beginning in ${monthLabel(month)}.`;
  if (!rows.length)
    return (
      <ChartShell
        title={title}
        summary={summary}
        state="empty"
        message="Add a category budget to compare it with spending."
      />
    );
  const max = rows.reduce(
    (largest, row) => Math.max(largest, row.budget, row.actual),
    1,
  );
  const chartRows = rows.slice(0, 12);
  const label = (categoryId: string) =>
    data.settings.categories.find((category) => category.id === categoryId)
      ?.name ?? "Category";
  return (
    <ChartShell
      title={title}
      summary={summary}
      state="ready"
      chart={
        <svg
          class="tracker-chart"
          viewBox={`0 0 320 ${chartRows.length * 24 + 4}`}
          aria-hidden="true"
        >
          {chartRows.map((row, index) => (
            <g key={row.categoryId}>
              <rect
                x="1"
                y={index * 24 + 3}
                width={(row.budget / max) * 316}
                height="8"
                fill="none"
                stroke="currentColor"
              />
              <rect
                x="1"
                y={index * 24 + 13}
                width={(row.actual / max) * 316}
                height="8"
                fill="currentColor"
              />
            </g>
          ))}
        </svg>
      }
      table={
        <Table
          caption="Budget comparison"
          rows={rows}
          rowKey={(row) => row.categoryId}
          columns={[
            {
              id: "category",
              label: "Category",
              rowHeader: true,
              cell: (row) => label(row.categoryId),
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
          ]}
        />
      }
    />
  );
}

function namedCard(accountId: string, data: TrackerData) {
  return (
    data.accounts.find(({ id }) => id === accountId)?.name ?? "Credit card"
  );
}

export function Dashboard({
  data,
  today,
  mutate,
}: {
  data: TrackerData;
  today: LocalDate;
  mutate: Mutate;
}) {
  const [month, setMonth] = useState<MonthKey>(monthOf(today));
  const [demoBusy, setDemoBusy] = useState(false);
  const ledger = ledgerFrom(data);
  const { totals, cards, cashFlow } = domainFunctions.dashboardSummary(
    month,
    ledger,
    data.budgets,
    data.settings,
    today,
  );
  const format = (value: number) => moneyLabel(value, data.settings);
  const ratio = (value: number | null) =>
    ratioLabel(value, data.settings.numberLocale);
  const widgets: Record<
    Settings["dashboardWidgets"][number]["id"],
    () => preact.JSX.Element
  > = {
    "net-worth": () => (
      <>
        <h2>Balances today</h2>
        <Metrics
          values={[
            {
              label: "Total assets",
              value: format(totals.assets),
              testId: "dashboard-assets",
            },
            {
              label: "Total liabilities",
              value: format(totals.liabilities),
              testId: "dashboard-liabilities",
            },
            {
              label: "Net worth",
              value: format(totals.netWorth),
              testId: "dashboard-net-worth",
            },
          ]}
        />
      </>
    ),
    "credit-cards": () => (
      <>
        <h2>Credit cards</h2>
        {cards.length ? (
          <Table
            caption="Card balances and utilization"
            rows={cards}
            rowKey={(row) => row.accountId}
            columns={[
              {
                id: "account",
                label: "Card",
                rowHeader: true,
                cell: (row) => namedCard(row.accountId, data),
              },
              {
                id: "owed",
                label: "Owed",
                numeric: true,
                cell: (row) => format(row.owed),
              },
              {
                id: "limit",
                label: "Limit",
                numeric: true,
                cell: (row) => format(row.limit),
              },
              {
                id: "used",
                label: "Utilization",
                cell: (row) =>
                  `${ratio(row.utilizationRatio)}${row.warn ? " (Above 30%)" : ""}`,
              },
            ]}
          />
        ) : (
          <EmptyState
            title="No cards yet"
            description="Add a credit card to track its balance and limit."
          />
        )}
      </>
    ),
    "monthly-cash-flow": () => (
      <>
        <h2>Cash flow in {monthLabel(month)}</h2>
        <Metrics
          values={[
            { label: "Salary", value: `+${format(cashFlow.salary)}` },
            {
              label: "Total income",
              value: `+${format(cashFlow.income)}`,
              testId: "dashboard-income",
            },
            {
              label: "Expenses",
              value: format(cashFlow.expenses),
              testId: "dashboard-expenses",
            },
            {
              label: "Debt payments",
              value: format(cashFlow.debtPayments),
              testId: "dashboard-debt-payments",
            },
            {
              label: "Net cash flow",
              value: format(cashFlow.netCashFlow),
              testId: "dashboard-net-cash-flow",
            },
            {
              label: "Total transfers",
              value: format(cashFlow.totalTransfers),
              testId: "dashboard-total-transfers",
            },
          ]}
        />
      </>
    ),
    "budget-vs-actual": () => (
      <BudgetChart data={data} today={today} month={month} />
    ),
    savings: () => (
      <>
        <h2>Savings</h2>
        <Metrics
          values={[
            { label: "Savings rate", value: ratio(cashFlow.savingsRate) },
          ]}
        />
      </>
    ),
  };

  return (
    <div class="tracker-stack">
      {!data.accounts.length && (
        <section class="tracker-panel">
          <EmptyState
            title="Start tracking your balances"
            description="Add your first account or explore with clearly labeled demo records. Records stay in this browser."
            action={
              <div class="tracker-actions">
                <a href="/app/accounts/">Add an account</a>
                <Button
                  disabled={demoBusy}
                  data-testid="load-demo"
                  onClick={() => {
                    setDemoBusy(true);
                    void mutate(
                      (repo) => repo.loadDemo(),
                      "Demo data loaded.",
                    ).finally(() => setDemoBusy(false));
                  }}
                >
                  Load demo data
                </Button>
              </div>
            }
          />
        </section>
      )}
      <section class="tracker-panel tracker-stack">
        <h2>Choose a month</h2>
        <MonthField month={month} onChange={setMonth} />
      </section>
      {data.settings.dashboardWidgets
        .filter(({ visible }) => visible)
        .map(({ id }) => (
          <section class="tracker-panel tracker-stack" key={id}>
            {widgets[id]()}
          </section>
        ))}
    </div>
  );
}
