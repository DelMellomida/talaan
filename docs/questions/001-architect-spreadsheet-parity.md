# Question 001 — Architect to Orchestrator

**Blocking?** No for Phase 0 contracts. Exact spreadsheet parity and the legacy importer require evidence in Phase 1.

## Question

Can the owner provide a synthetic workbook that preserves the original sheet headers, formats, and formulas? The spec gives sheet names, core balance formulas, and most fields. The workbook is needed to validate varied date formats, actual column names, and details such as the savings-rate formula and how salary is categorized.

The workbook may also clarify savings progress when a goal has no linked account and how a non-first-day budget period maps to its selected month. Current contracts accept a saved amount from the caller and an explicit date range for standalone budget calculations, leaving those policies open.

## Options

1. Provide a workbook copy containing only fabricated values, with the original structure and representative formula examples.
2. Provide sanitized headers, formulas, and sample rows in text, then confirm any remaining product decisions explicitly.

## Recommendation

Use option 1 for portable parity tests. Do not share a workbook containing real personal or financial data.
