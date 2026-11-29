# Question 004 — Data Layer to Orchestrator and Architect

**Blocking?** Imports succeed when Settings contains matching categories. Importing a workbook into a fresh tracker may need an extra category setup step.

## Question

The legacy workbook refers to categories by name. The current legacy import contract contains no categories, so it cannot add missing categories atomically with the workbook. Should import ask the user to create or map missing categories before applying, or should the Architect extend the contract to support reviewed category additions?

## Options

1. Keep category resolution against Settings and surface unmatched categories in preview. Document the category setup step.
2. Extend the import contract to carry proposed category additions with the preview, let the user review those additions, then apply all records and categories in one transaction.

## My recommendation and why

Start with option 1 under the existing contract. Option 2 would remove setup work for a fresh tracker while preserving user control, but requires an explicit UI and contract change before implementation.
