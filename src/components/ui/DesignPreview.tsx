import { useState } from "preact/hooks";
import {
  Badge,
  Button,
  ChartShell,
  Checkbox,
  DateInput,
  Dialog,
  EmptyState,
  Field,
  HandmadeSlot,
  IconButton,
  MoneyInput,
  ProgressBar,
  Select,
  Skeleton,
  Table,
  Tabs,
  TextInput,
  Toast,
  type SortDirection,
  type TableColumn,
} from "./index";
import { AlertGlyph, MinusGlyph, PlusGlyph } from "./glyphs/lucide";

const categories = [
  { label: "Books", spending: 12000 },
  { label: "Market", spending: 35000 },
] as const;

type DemoRow = (typeof categories)[number];
const columns: TableColumn<DemoRow>[] = [
  {
    id: "category",
    label: "Category",
    cell: (row) => row.label,
    rowHeader: true,
  },
  {
    id: "spending",
    label: "Spending",
    cell: (row) => (row.spending === 12000 ? "₱120.00" : "₱350.00"),
    numeric: true,
    sortable: true,
  },
];

export function DesignPreview() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [direction, setDirection] = useState<SortDirection>("ascending");
  const rows =
    direction === "ascending" ? categories : [...categories].reverse();

  return (
    <div class="ui-preview">
      <header class="ui-stack">
        <h1>Design system</h1>
        <p>Shared controls, data and feedback patterns.</p>
      </header>

      <section class="ui-stack">
        <h2>Controls</h2>
        <div class="ui-preview-actions">
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            Open dialog
          </Button>
          <Button onClick={() => setMessage("Demo record removed.")}>
            Remove demo record
          </Button>
          <Button disabled>Unavailable</Button>
          <IconButton
            label="Add demo record"
            glyph={PlusGlyph}
            onClick={() => setMessage("Demo record added.")}
          />
        </div>
        <div class="ui-preview-fields">
          <Field
            label="Description"
            required
            hint="Use a short, recognisable name."
          >
            {(binding) => (
              <TextInput {...binding} required placeholder="Example: Books" />
            )}
          </Field>
          <Field label="Amount" error="Enter an amount greater than zero.">
            {(binding) => <MoneyInput {...binding} defaultValue="0" />}
          </Field>
          <Field label="Date">
            {(binding) => <DateInput {...binding} defaultValue="2026-01-01" />}
          </Field>
          <Field label="Category">
            {(binding) => (
              <Select {...binding}>
                <option>Books</option>
                <option>Market</option>
              </Select>
            )}
          </Field>
          <Checkbox label="Include in monthly summary" defaultChecked />
        </div>
        <Toast
          message={message}
          onUndo={
            message.includes("removed")
              ? () => setMessage("Removal undone.")
              : undefined
          }
          onDismiss={() => setMessage("")}
        />
        <Dialog
          title="Demo dialog"
          description="Escape and Close both return focus to the opener."
          open={dialogOpen}
          onDismiss={() => setDialogOpen(false)}
        >
          <p>Use this pattern for a brief decision.</p>
        </Dialog>
      </section>

      <section class="ui-stack">
        <h2>Data</h2>
        <Tabs
          label="Demo view"
          tabs={[
            {
              id: "table",
              label: "Table",
              content: (
                <Table
                  caption="Spending by category"
                  rows={rows}
                  columns={columns}
                  rowKey={(row) => row.label}
                  sort={{ column: "spending", direction }}
                  onSort={(_column, next) => setDirection(next)}
                />
              ),
            },
            {
              id: "chart",
              label: "Chart",
              content: (
                <ChartShell
                  state="ready"
                  title="Spending"
                  summary="Market spending exceeds book spending. Use the data table for exact amounts."
                  chart={
                    <svg viewBox="0 0 220 54" focusable="false">
                      <rect
                        x="0"
                        y="4"
                        width="72"
                        height="16"
                        fill="var(--brand)"
                      />
                      <rect
                        x="0"
                        y="32"
                        width="210"
                        height="16"
                        fill="var(--brand)"
                      />
                    </svg>
                  }
                  table={
                    <Table
                      caption="Chart values"
                      rows={categories}
                      columns={columns}
                      rowKey={(row) => row.label}
                    />
                  }
                />
              ),
            },
            { id: "history", label: "History", content: null, disabled: true },
          ]}
        />
        <ProgressBar label="Goal progress" value={35} valueText="35% saved" />
      </section>

      <section class="ui-stack">
        <h2>Feedback</h2>
        <div class="ui-preview-actions">
          <Badge tone="positive" glyph={PlusGlyph}>
            Income
          </Badge>
          <Badge tone="negative" glyph={MinusGlyph}>
            Over budget
          </Badge>
          <Badge tone="warning" glyph={AlertGlyph}>
            Review needed
          </Badge>
        </div>
        <EmptyState
          title="No transactions yet"
          description="Add an income, expense, transfer, or debt payment to see it here."
        />
        <Skeleton label="Loading example" />
        <HandmadeSlot />
      </section>
    </div>
  );
}
