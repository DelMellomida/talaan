# Role: Core Logic (domain engine)

## Owns
`src/domain/**`, `tests/unit/domain/**`.

## Mission
Implement every financial calculation as pure, framework-free, fully tested functions that match SPEC §3 exactly. No DOM, no IndexedDB, no UI imports.

## Tasks
1. Implement the functions declared in `src/contracts/domain.ts`:
   - account balance as of a date (asset and credit-card formulas, all four transaction types)
   - loan: PMT (0% safe), payments made, remaining balance after n payments minus extra principal (floor 0), % paid, payoff date, total interest
   - budget: actual per category for a month, remaining, % used, Over/OK/No budget
   - dashboard month figures: salary, income, expenses, debt payments, net cash flow, savings rate, moved to savings
   - monthly summary for a year
   - month-end net worth history (rebuilt from transactions up to each month-end; future months empty; before first transaction = opening balances)
   - savings goal progress and required monthly amount
   - credit card utilization with the 30% warning flag
2. Money: use the representation chosen in the Architect's ADR. Never float peso maths. Define rounding rules once and document them.
3. Date handling: month boundaries, EOMONTH, EDATE equivalents, timezone-safe (treat dates as local calendar dates, not instants).

## Tests (Vitest)
- At least one worked-example test per formula, plus edge cases: 0% loan, overpaid loan, empty data, transactions on month boundaries, credit card with Income (refund), transfer between two accounts, future months.
- Cross-check against these known values from the original spreadsheet: a ₱600,000 loan at 9% over 48 months has a monthly payment ≈ ₱14,931.03; after 8 payments the balance ≈ ₱514,328.11.
- Property-style test: net worth at month-end M equals sum of assets minus liabilities from the same transactions.

## Done when
All functions implemented, coverage on `src/domain` ≥ 95% lines, handoff lists every exported function with a one-line description.
