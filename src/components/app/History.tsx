import { useState } from "preact/hooks";
import type { LocalDate, Money } from "../../contracts/types";
import { moneyLabel, monthLabel, ratioLabel } from "../../app/format";
import {
  domainFunctions,
  ledgerFrom,
  type TrackerData,
} from "../../app/storage";
import { ChartShell, EmptyState, Field, Table, TextInput } from "../ui";

export function History({
  data,
  today,
  netWorth,
}: {
  data: TrackerData;
  today: LocalDate;
  netWorth?: boolean;
}) {
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [input, setInput] = useState(String(year));
  const [error, setError] = useState<string>();
  const ledger = ledgerFrom(data);
  return (
    <div class="tracker-stack">
      <section class="tracker-panel tracker-stack">
        <h2>Choose a year</h2>
        <Field label="Year" error={error}>
          {(binding) => (
            <TextInput
              {...binding}
              inputMode="numeric"
              maxLength={4}
              value={input}
              data-testid="selected-year"
              onInput={(event) => {
                const value = event.currentTarget.value;
                setInput(value);
                if (/^\d{4}$/.test(value) && Number(value) > 0) {
                  setYear(Number(value));
                  setError(undefined);
                }
              }}
              onBlur={() =>
                setError(
                  input === String(year).padStart(4, "0")
                    ? undefined
                    : "Enter a four-digit year.",
                )
              }
            />
          )}
        </Field>
      </section>
      {!data.accounts.length && (
        <section class="tracker-panel">
          <EmptyState
            title="No accounts to summarize yet"
            description="Add an account to build a history from your opening balance and transactions."
          />
        </section>
      )}
      <section class="tracker-panel">
        {netWorth ? (
          <NetWorthTable data={data} year={year} today={today} />
        ) : (
          <MonthlyTable
            data={data}
            rows={domainFunctions.yearSummary(year, ledger, data.settings)}
          />
        )}
      </section>
    </div>
  );
}

function HistoryChart({ values }: { values: readonly (Money | null)[] }) {
  const maximum = Math.max(
    1,
    ...values.flatMap((value) => (value === null ? [] : [Math.abs(value)])),
  );
  return (
    <svg class="tracker-chart" viewBox="0 0 360 110" aria-hidden="true">
      <line
        x1="0"
        x2="360"
        y1="55"
        y2="55"
        stroke="currentColor"
        opacity=".5"
      />
      {values.map((value, index) => {
        if (value === null) return null;
        const height = (Math.abs(value) / maximum) * 50;
        return (
          <rect
            key={index}
            x={5 + index * 30}
            width="20"
            y={value < 0 ? 55 : 55 - height}
            height={height}
            fill="currentColor"
            opacity={value < 0 ? ".65" : "1"}
          />
        );
      })}
    </svg>
  );
}

function MonthlyTable({
  data,
  rows,
}: {
  data: TrackerData;
  rows: ReturnType<typeof domainFunctions.yearSummary>;
}) {
  const format = (amount: Money) => moneyLabel(amount, data.settings);
  return (
    <ChartShell
      title="Monthly cash flow"
      summary="Net cash flow for each month, from January to December. The table includes salary, income, spending, and payments."
      state="ready"
      chart={<HistoryChart values={rows.map((row) => row.netCashFlow)} />}
      table={
        <Table
          caption="Monthly income and spending"
          rowKey={(row) => row.month}
          rows={rows}
          columns={[
            {
              id: "month",
              label: "Month",
              rowHeader: true,
              cell: (row) => monthLabel(row.month),
            },
            {
              id: "salary",
              label: "Salary",
              numeric: true,
              cell: (row) => format(row.salary),
            },
            {
              id: "income",
              label: "Total income",
              numeric: true,
              cell: (row) => format(row.income),
            },
            {
              id: "expenses",
              label: "Expenses",
              numeric: true,
              cell: (row) => format(row.expenses),
            },
            {
              id: "debt",
              label: "Debt payments",
              numeric: true,
              cell: (row) => format(row.debtPayments),
            },
            {
              id: "cash",
              label: "Net cash flow",
              numeric: true,
              cell: (row) => format(row.netCashFlow),
            },
            {
              id: "rate",
              label: "Savings rate",
              numeric: true,
              cell: (row) =>
                ratioLabel(row.savingsRate, data.settings.numberLocale),
            },
          ]}
        />
      }
    />
  );
}

function NetWorthTable({
  data,
  year,
  today,
}: {
  data: TrackerData;
  year: number;
  today: LocalDate;
}) {
  const rows = domainFunctions.netWorthHistory(year, ledgerFrom(data), today);
  const format = (amount: Money) => moneyLabel(amount, data.settings);
  return (
    <ChartShell
      title="Month-end net worth"
      summary="Balances are rebuilt from recorded transactions. Future months and January’s change are blank."
      state="ready"
      chart={
        <HistoryChart
          values={rows.map((row) => row.snapshot?.totals.netWorth ?? null)}
        />
      }
      table={
        <Table
          caption="Net worth and account balances by month"
          rowKey={(row) => row.month}
          rows={rows}
          columns={[
            {
              id: "month",
              label: "Month",
              rowHeader: true,
              cell: (row) => monthLabel(row.month),
            },
            {
              id: "assets",
              label: "Assets",
              numeric: true,
              cell: (row) =>
                row.snapshot ? format(row.snapshot.totals.assets) : "",
            },
            {
              id: "liabilities",
              label: "Liabilities",
              numeric: true,
              cell: (row) =>
                row.snapshot ? format(row.snapshot.totals.liabilities) : "",
            },
            {
              id: "balance",
              label: "Net worth",
              numeric: true,
              cell: (row) =>
                row.snapshot ? format(row.snapshot.totals.netWorth) : "",
            },
            {
              id: "change",
              label: "Change",
              numeric: true,
              cell: (row) => (
                <span data-testid="net-worth-change">
                  {row.snapshot?.change == null
                    ? ""
                    : format(row.snapshot.change)}
                </span>
              ),
            },
            ...data.accounts.map((account) => ({
              id: account.id,
              label: account.name,
              numeric: true,
              cell: (row: (typeof rows)[number]) => {
                const balance = row.snapshot?.balances.find(
                  ({ accountId }) => accountId === account.id,
                );
                return balance ? format(balance.balance) : "";
              },
            })),
          ]}
        />
      }
    />
  );
}
