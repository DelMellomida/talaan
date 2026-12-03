import { useState } from "preact/hooks";
import type {
  AccountKind,
  AccountType,
  Category,
  Settings as Preferences,
} from "../../contracts/types";
import type { Mutate, TrackerData } from "../../app/storage";
import { checkAccent } from "../../styles/accent";
import { Button, Checkbox, Table } from "../ui";
import {
  InputField,
  SelectField,
  integer,
  valueOf,
  type Errors,
} from "./forms";

type Props = { data: TrackerData; mutate: Mutate };
type SaveSettings = (
  settings: Preferences,
  message: string,
  undo?: Preferences,
) => Promise<boolean>;

const kinds = {
  cash: "Cash",
  checking: "Checking",
  savings: "Savings",
  investment: "Investment",
  "credit-card": "Credit card",
  loan: "Loan",
} as const;
const widgets = {
  "net-worth": "Balances today",
  "credit-cards": "Credit cards",
  "monthly-cash-flow": "Monthly cash flow",
  "budget-vs-actual": "Budget vs actual",
  savings: "Savings rate",
} as const;

export function Settings({ data, mutate }: Props) {
  const settings = data.settings;
  const save: SaveSettings = (next, message, undo) =>
    mutate(
      (repo) => repo.settings.put(next),
      message,
      undo ? (repo) => repo.settings.put(undo) : undefined,
    );
  return (
    <div class="tracker-stack">
      <PreferenceForm
        settings={settings}
        save={save}
        key={[
          settings.currencyCode,
          settings.currencySymbol,
          settings.numberLocale,
          settings.dateFormat,
          settings.budgetPeriodStartDay,
          settings.payCycleDays.join(","),
          settings.theme,
          settings.accentColor,
        ].join("|")}
      />
      <CategorySettings settings={settings} save={save} />
      <AccountTypeSettings settings={settings} save={save} />
      <section
        class="tracker-panel tracker-stack"
        data-testid="dashboard-widget-settings"
      >
        <h2>Dashboard widgets</h2>
        <p>Choose which sections appear and change their order.</p>
        <ol class="tracker-widget-settings">
          {settings.dashboardWidgets.map(({ id, visible }, index) => {
            const move = (direction: -1 | 1) => {
              const dashboardWidgets = [...settings.dashboardWidgets];
              const target = index + direction;
              [dashboardWidgets[index], dashboardWidgets[target]] = [
                dashboardWidgets[target]!,
                dashboardWidgets[index]!,
              ];
              void save(
                { ...settings, dashboardWidgets },
                "Widget order saved.",
              );
            };
            return (
              <li key={id} class="tracker-actions">
                <Checkbox
                  label={`Show ${widgets[id]}`}
                  checked={visible}
                  data-testid={`widget-visible-${id}`}
                  onChange={(event) => {
                    const next = event.currentTarget.checked;
                    const dashboardWidgets = settings.dashboardWidgets.map(
                      (widget) =>
                        widget.id === id
                          ? { ...widget, visible: next }
                          : widget,
                    );
                    void save(
                      { ...settings, dashboardWidgets },
                      "Widget visibility saved.",
                    );
                  }}
                />
                <Button
                  variant="quiet"
                aria-label={`Move up: ${widgets[id]}`}
                  disabled={index === 0}
                  onClick={() => move(-1)}
                >
                  Move up
                </Button>
                <Button
                  variant="quiet"
                aria-label={`Move down: ${widgets[id]}`}
                  disabled={index === settings.dashboardWidgets.length - 1}
                  onClick={() => move(1)}
                >
                  Move down
                </Button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function PreferenceForm({
  settings,
  save,
}: {
  settings: Preferences;
  save: SaveSettings;
}) {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  return (
    <form
      class="tracker-panel tracker-stack"
      data-testid="preferences-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const currencyCode = valueOf(fields, "currencyCode").toUpperCase();
        const currencySymbol = valueOf(fields, "currencySymbol");
        const numberLocale = valueOf(fields, "numberLocale");
        const budgetPeriodStartDay = integer(
          valueOf(fields, "budgetDay"),
          1,
          31,
        );
        const payDays = valueOf(fields, "payDays");
        const payCycle = payDays
          ? payDays.split(",").map((item) => integer(item.trim(), 1, 31))
          : [];
        const accent = checkAccent(valueOf(fields, "accent"));
        const issues: Errors = {};
        if (!/^[A-Z]{3}$/.test(currencyCode))
          issues.currencyCode =
            "Enter a three-letter currency code, such as PHP.";
        if (!currencySymbol) issues.currencySymbol = "Enter a currency symbol.";
        try {
          if (!numberLocale) throw new RangeError();
          new Intl.NumberFormat(numberLocale);
        } catch {
          issues.numberLocale = "Enter a locale code such as en-PH.";
        }
        if (budgetPeriodStartDay === null)
          issues.budgetDay = "Enter a day from 1 to 31.";
        if (
          payCycle.includes(null) ||
          new Set(payCycle).size !== payCycle.length
        )
          issues.payDays =
            "Enter different days from 1 to 31, separated by commas.";
        if (!accent)
          issues.accent =
            "Enter a six-digit color that can be paired with WCAG AA text (4.5:1).";
        setErrors(issues);
        if (
          Object.keys(issues).length ||
          budgetPeriodStartDay === null ||
          !accent
        )
          return;
        setSaving(true);
        await save(
          {
            ...settings,
            currencyCode,
            currencySymbol,
            numberLocale,
            budgetPeriodStartDay,
            dateFormat: valueOf(
              fields,
              "dateFormat",
            ) as Preferences["dateFormat"],
            payCycleDays: payCycle as number[],
            theme: valueOf(fields, "theme") as Preferences["theme"],
            accentColor: accent.background,
          },
          "Preferences saved.",
        );
        setSaving(false);
      }}
    >
      <h2>Format and appearance</h2>
      <div class="tracker-form-fields">
        <InputField
          name="currencyCode"
          label="Currency code"
          initial={settings.currencyCode}
          errors={errors}
          testId="currency-code"
          maxLength={3}
          required
        />
        <InputField
          name="currencySymbol"
          label="Currency symbol"
          initial={settings.currencySymbol}
          errors={errors}
          testId="currency-symbol"
          maxLength={16}
          required
        />
        <InputField
          name="numberLocale"
          label="Number locale"
          initial={settings.numberLocale}
          errors={errors}
          testId="number-locale"
          maxLength={64}
          required
        />
        <SelectField
          name="dateFormat"
          label="Date format"
          initial={settings.dateFormat}
          testId="date-format"
        >
          {["YYYY-MM-DD", "DD/MM/YYYY", "MM/DD/YYYY"].map((option) => (
            <option key={option}>{option}</option>
          ))}
        </SelectField>
        <InputField
          name="budgetDay"
          label="Budget period start day"
          initial={String(settings.budgetPeriodStartDay)}
          errors={errors}
          testId="budget-start-day"
          required
        />
        <InputField
          name="payDays"
          label="Pay-cycle days"
          hint="For example, 15, 30"
          initial={settings.payCycleDays.join(", ")}
          errors={errors}
          testId="pay-cycle-days"
        />
        <SelectField
          name="theme"
          label="Theme"
          initial={settings.theme}
          testId="theme"
        >
          <option value="system">System setting</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </SelectField>
        <InputField
          name="accent"
          label="Accent color"
          hint="Use a six-digit hex color, such as #1d3fae."
          initial={settings.accentColor}
          errors={errors}
          testId="accent-color"
          maxLength={7}
          required
        />
      </div>
      <div>
        <Button
          type="submit"
          variant="primary"
          disabled={saving}
          data-testid="save-preferences"
        >
          Save preferences
        </Button>
      </div>
    </form>
  );
}

function CategorySettings({
  settings,
  save,
}: {
  settings: Preferences;
  save: SaveSettings;
}) {
  const [editing, setEditing] = useState<Category | null>(null);
  return (
    <section class="tracker-panel tracker-stack">
      <h2>Categories</h2>
      <p>
        Archive categories you no longer use. Their existing transactions stay
        in your history. Use <a href="/app/budget/">Budget</a> to set a monthly
        amount.
      </p>
      <Table
        caption="Transaction categories"
        rows={settings.categories}
        rowKey={(item) => item.id}
        columns={[
          {
            id: "name",
            label: "Category",
            rowHeader: true,
            cell: (item) => item.name,
          },
          {
            id: "kind",
            label: "Type",
            cell: (item) => (item.kind === "income" ? "Income" : "Expense"),
          },
          {
            id: "status",
            label: "Status",
            cell: (item) => (item.archived ? "Archived" : "Active"),
          },
          {
            id: "actions",
            label: "Actions",
            cell: (item) => (
              <div class="tracker-actions">
                <Button variant="quiet" onClick={() => setEditing(item)}>
                  Edit category
                </Button>
                <Button
                  variant="quiet"
                  onClick={() => {
                    const categories = settings.categories.map((category) =>
                      category.id === item.id
                        ? { ...category, archived: !category.archived }
                        : category,
                    );
                    void save(
                      { ...settings, categories },
                      item.archived
                        ? "Category restored."
                        : "Category archived.",
                      settings,
                    );
                  }}
                >
                  {item.archived ? "Restore category" : "Archive category"}
                </Button>
              </div>
            ),
          },
        ]}
      />
      <CategoryForm
        key={editing?.id ?? "new"}
        item={editing}
        settings={settings}
        save={save}
        cancel={() => setEditing(null)}
      />
    </section>
  );
}

function CategoryForm({
  item,
  settings,
  save,
  cancel,
}: {
  item: Category | null;
  settings: Preferences;
  save: SaveSettings;
  cancel: () => void;
}) {
  const [kind, setKind] = useState<Category["kind"]>(item?.kind ?? "expense");
  const [errors, setErrors] = useState<Errors>({});
  return (
    <form
      class="tracker-stack"
      data-testid="category-form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const name = valueOf(fields, "name");
        if (
          !name ||
          settings.categories.some(
            (category) =>
              category.id !== item?.id &&
              category.name.toLowerCase() === name.toLowerCase(),
          )
        ) {
          setErrors({
            name: !name
              ? "Enter a category name."
              : "Use a different category name.",
          });
          return;
        }
        setErrors({});
        const id = item?.id ?? crypto.randomUUID();
        const next: Category = {
          id,
          name,
          kind,
          archived: item?.archived ?? false,
        };
        const categories = item
          ? settings.categories.map((category) =>
              category.id === id ? next : category,
            )
          : [...settings.categories, next];
        const salaryCategoryIds = settings.salaryCategoryIds.filter(
          (category) => category !== id,
        );
        if (kind === "income" && fields.has("salary"))
          salaryCategoryIds.push(id);
        if (
          await save(
            { ...settings, categories, salaryCategoryIds },
            "Category saved.",
          )
        ) {
          if (item) cancel();
          else form.reset();
        }
      }}
    >
      <h3>{item ? "Edit category" : "Add a category"}</h3>
      <div class="tracker-form-fields">
        <InputField
          name="name"
          label="Category name"
          initial={item?.name}
          errors={errors}
          required
          testId="category-name"
          maxLength={120}
        />
        {item ? (
          <p>Type: {kind === "income" ? "Income" : "Expense"}</p>
        ) : (
          <SelectField
            name="kind"
            label="Category type"
            value={kind}
            onChange={(value) => setKind(value as Category["kind"])}
            testId="category-kind"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </SelectField>
        )}
        {kind === "income" && (
          <Checkbox
            name="salary"
            label="Count this as a salary category"
            defaultChecked={Boolean(
              item && settings.salaryCategoryIds.includes(item.id),
            )}
          />
        )}
      </div>
      <div class="tracker-actions">
        <Button type="submit" variant="primary" data-testid="save-category">
          Save category
        </Button>
        {item && <Button onClick={cancel}>Cancel</Button>}
      </div>
    </form>
  );
}

function AccountTypeSettings({
  settings,
  save,
}: {
  settings: Preferences;
  save: SaveSettings;
}) {
  const [editing, setEditing] = useState<AccountType | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  return (
    <section class="tracker-panel tracker-stack">
      <h2>Account types</h2>
      <p>
        Give an account type a label. Its base type controls how the tracker
        calculates balances.
      </p>
      <Table
        caption="Account types"
        rows={settings.accountTypes}
        rowKey={(item) => item.id}
        columns={[
          {
            id: "label",
            label: "Label",
            rowHeader: true,
            cell: (item) => item.label,
          },
          { id: "kind", label: "Base type", cell: (item) => kinds[item.kind] },
          {
            id: "actions",
            label: "Actions",
            cell: (item) => (
              <Button
                variant="quiet"
                onClick={() => {
                  setErrors({});
                  setEditing(item);
                }}
              >
                Edit type
              </Button>
            ),
          },
        ]}
      />
      <form
        key={editing?.id ?? "new"}
        class="tracker-stack"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const fields = new FormData(form);
          const label = valueOf(fields, "name");
          if (
            !label ||
            settings.accountTypes.some(
              (item) =>
                item.id !== editing?.id &&
                item.label.toLowerCase() === label.toLowerCase(),
            )
          ) {
            setErrors({
              name: !label
                ? "Enter a type label."
                : "Use a different type label.",
            });
            return;
          }
          setErrors({});
          const next: AccountType = {
            id: editing?.id ?? crypto.randomUUID(),
            label,
            kind: editing?.kind ?? (valueOf(fields, "kind") as AccountKind),
          };
          const accountTypes = editing
            ? settings.accountTypes.map((item) =>
                item.id === next.id ? next : item,
              )
            : [...settings.accountTypes, next];
          if (
            await save({ ...settings, accountTypes }, "Account type saved.")
          ) {
            setEditing(null);
            form.reset();
          }
        }}
      >
        <h3>{editing ? "Edit an account type" : "Add an account type"}</h3>
        <div class="tracker-form-fields">
          <InputField
            name="name"
            label="Account type label"
            initial={editing?.label}
            errors={errors}
            required
            maxLength={120}
          />
          {editing ? (
            <p>Base type: {kinds[editing.kind]}</p>
          ) : (
            <SelectField name="kind" label="Base account type">
              {Object.entries(kinds).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </SelectField>
          )}
        </div>
        <div class="tracker-actions">
          <Button type="submit" variant="primary">
            Save account type
          </Button>
          {editing && (
            <Button
              onClick={() => {
                setErrors({});
                setEditing(null);
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
