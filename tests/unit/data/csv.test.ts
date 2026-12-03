import { describe, expect, it } from "vitest";
import type { Transaction } from "../../../src/contracts/types";
import {
  exportTransactionCsv,
  formatAmount,
  parseAmount,
  previewTransactionCsv,
  readCsv,
  suggestTransactionCsvMapping,
  writeCsv,
} from "../../../src/data/csv";
import { defaultSettings, demoData } from "../../../src/data/defaults";

const { categories } = defaultSettings();
const { accounts, transactions } = demoData(defaultSettings());
const references = { accounts, categories };

describe("CSV transactions", () => {
  it("round-trips cents, types, all references and formula-looking descriptions", () => {
    const expected = transactions.map((row, index): Transaction => ({
      ...row,
      description: index === 0 ? '=1,"demo"\r\nline' : row.description,
    }));
    const csv = exportTransactionCsv(expected);
    expect(csv).toContain("\"'=1,");
    let row = 0;
    const preview = previewTransactionCsv(
      csv,
      suggestTransactionCsvMapping(readCsv(csv)[0]),
      references,
      {
        talaanExport: true,
        createId: () => expected[row++].id,
      },
    );
    expect(preview).toEqual({ issues: [], rows: expected });
  });

  it("maps reordered columns and reports the original malformed row", () => {
    const csv = writeCsv([
      ["Amount", "Account", "Type", "Category", "Date"],
      ["8.02", "demo-cash", "Expense", "groceries", "2026-03-03"],
      ["0", "demo-cash", "Expense", "groceries", "2026-03-04"],
      ["11.01", "unknown", "Expense", "groceries", "2026-03-05"],
    ]);
    const preview = previewTransactionCsv(
      csv,
      suggestTransactionCsvMapping(readCsv(csv)[0]),
      references,
      { createId: () => "row-1" },
    );
    expect(preview.rows).toMatchObject([{ amount: 802, description: "" }]);
    expect(preview.issues.map((issue) => issue.row)).toEqual([3, 4]);
  });

  it("rejects malformed quoting and exact-money overflow", () => {
    expect(() => readCsv('date,description\n2026-01-01,"unclosed')).toThrow(
      /unclosed/u,
    );
    expect(() => parseAmount("90071992547409.92")).toThrow(/range/u);
    expect(parseAmount(formatAmount(-Number.MAX_SAFE_INTEGER))).toBe(
      -Number.MAX_SAFE_INTEGER,
    );
  });
});
