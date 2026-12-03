# Question 011 — Workbook parity and Talaan rules

The supplied workbook was inspected read-only. This note contains structural evidence only. Use fabricated records for tests and keep the source workbook out of commits and fixtures.

## Import layout

The four import tabs use row 4 headers and start data on row 5. Dates use Excel's default 1900 date system and `dd-mmm-yyyy` display. Peso fields are numeric. The annual interest rate is stored as an Excel fractional percentage. Account references and categories are text labels.

| Sheet | Headers in column order |
|---|---|
| Transactions | Date, Description, Category, Type, Account (from), To Account, Amount (₱) |
| Accounts | Account Name, Type, Opening Balance (₱), Current Balance (₱), Credit Limit (₱), Utilization, Due Day of Month, Notes |
| Loans | Loan Name, Original Principal (₱), Annual Interest Rate, Term (months), Start Date, Payments Made Before Tracking, Monthly Payment (₱), Payments Made (total), Extra Principal Paid (₱), Remaining Balance (₱), % Paid Off, Payoff Date, Total Interest Over Life (₱) |
| Budget | Expense Category, Monthly Budget (₱), Actual (₱), Remaining (₱), % Used, Status |

Import inputs only. Accounts D/F, Loans G/H/J–M, and Budget C–F are computed outputs. Budget row 30 is the totals row. The workbook links a loan to its account by matching Loan Name and Account Name. Account Notes are outside the current contract. Skip those notes and warn in the import preview that Account Notes are skipped, without displaying their contents.

## Formula evidence

- Dashboard B16–B21 and Monthly B6–G6. Salary is Income in the Salary category. Net cash flow is income minus expenses minus debt payments. Savings rate is net cash flow divided by income, blank when income is zero.
- Dashboard B22 sums all Transfer amounts in the selected calendar month with no destination filter. Preserve the calculation and label it “Total transfers”.
- Loans G5–M5. Payoff date adds the contractual term to the start date. Lifetime interest is the unrounded scheduled payment times term minus principal. Remaining balance uses prior payments plus matching debt payments, subtracts aggregate extra principal, and floors at zero.
- Net Worth C5:C30 and D30. Current month uses the full month-end cutoff. Future months are blank. Keep January change blank and subtract the preceding month for February onward. The spreadsheet applies aggregate prior payments and extra principal at every cutoff. Talaan uses opening balance before the loan starts.
- Budget B3 and C5:F5. Actuals use calendar months. A zero allocation leaves percent used blank. The workbook labels spending with zero allocation “No budget” and shows a dash if actual is also zero. The spec calls for Over/OK. Recommend following the spec and flagging positive spending over zero as Over.

## Approved app rules

- Transfers: sum all transfers in the selected month regardless of source or destination. Use “Total transfers” in the UI. Route the existing shared field name to the Architect before changing the contract.
- Goals: divide the remainder across the remaining months, count a partial month as a contribution, round up to a centavo, and require the full remainder once due.
- Custom budget periods: name each period by the month it starts, clamp the configured start day to the last day of short months, and end the day before the next start.
- Historical loans: use the opening balance before the loan starts and apply aggregate prior payments and extra principal from the first modeled month.
