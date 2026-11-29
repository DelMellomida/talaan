import type { ComponentChildren } from "preact";
import { useId } from "preact/hooks";
import { Icon } from "./Icon";
import { ArrowDownGlyph, ArrowUpGlyph, SortGlyph } from "./glyphs/lucide";

export type SortDirection = "ascending" | "descending";

export type TableColumn<Row> = {
  id: string;
  label: string;
  cell: (row: Row) => ComponentChildren;
  numeric?: boolean;
  sortable?: boolean;
  rowHeader?: boolean;
};

type TableProps<Row> = {
  caption: string;
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  emptyMessage?: string;
  sort?: { column: string; direction: SortDirection };
  onSort?: (column: string, direction: SortDirection) => void;
};

export function Table<Row>({
  caption,
  columns,
  rows,
  rowKey,
  sort,
  onSort,
  emptyMessage = "Nothing to show yet.",
}: TableProps<Row>) {
  const captionId = useId();
  return (
    <div
      class="ui-table-region"
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
    >
      <table class="ui-table">
        <caption id={captionId}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const direction =
                sort?.column === column.id ? sort.direction : undefined;
              return (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={direction}
                  class={column.numeric ? "ui-numeric" : undefined}
                >
                  {column.sortable && onSort ? (
                    <button
                      type="button"
                      class="ui-sort"
                      onClick={() =>
                        onSort(
                          column.id,
                          direction === "ascending"
                            ? "descending"
                            : "ascending",
                        )
                      }
                    >
                      {column.label}
                      <Icon
                        glyph={
                          direction === "ascending"
                            ? ArrowUpGlyph
                            : direction === "descending"
                              ? ArrowDownGlyph
                              : SortGlyph
                        }
                      />
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => {
                  const className = column.numeric
                    ? "money ui-numeric"
                    : undefined;
                  return column.rowHeader ? (
                    <th key={column.id} scope="row" class={className}>
                      {column.cell(row)}
                    </th>
                  ) : (
                    <td key={column.id} class={className}>
                      {column.cell(row)}
                    </td>
                  );
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td colspan={columns.length}>{emptyMessage}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
