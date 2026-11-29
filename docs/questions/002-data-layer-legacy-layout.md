# Question 002 — Data Layer to Orchestrator

**Blocking?** Verified parity with the original workbook requires a synthetic copy. The parser and tests for the four sheets named in SPEC can proceed against a canonical fixture.

## Question

Please route Architect question 001 for the original headers, date and currency representations, annual-rate format, account and category references, and any computed cells among imported columns. The real workbook must contain fabricated values only.

## Options

1. Use a synthetic replica retaining original headers, formulas, and cell types.
2. Supply sanitized header rows, examples, and formula descriptions.

## My recommendation and why

Use option 1. It can serve directly as a regression fixture for the legacy importer, including date and percentage cells.
