# Question 010 — from Core Logic — to Orchestrator

**Blocking?** Yes for the affected calculations. Account postings, PMT,
budget actuals and card utilization can proceed.

## Question

Which rules does the spreadsheet use for these cases?

| Calculation | Recommended interpretation | Alternative to confirm |
| --- | --- | --- |
| Savings rate | Net cash flow divided by income, null when income is zero | Moved to savings divided by income, or exclude debt payments from the numerator |
| Moved to savings | Sum transfers into savings from accounts other than savings, gross of withdrawals | Subtract withdrawals, count every inbound transfer, or include direct income |
| Dated goals | Round up the remaining amount over the number of monthly contributions, counting a partial month as one and requiring the full remainder when due | Count calendar month boundaries or start contributing in the next month |
| Historical loans | Use the opening balance before the opening date and the model from the start date onward. Apply prior payments and accumulated extra principal from the earliest modeled date until dated inputs are available | Derive payment dates or add dated events to the loan contract |
| Loan payoff date and interest | Show the contractual end date and total scheduled interest, because the timing of extra principal is unavailable | Show estimated early payoff and adjusted interest using dated extra payments |
| Dashboard budget | A named month begins on its configured start day, clamped to the end of short months. End immediately before the next cycle starts | Name a cycle by the month it ends, or always use a calendar month |
| Net worth month boundaries | Use today for the active month and show future months empty. Compare January to the prior December | Use the active month's full month-end and leave January change empty |

## My recommendation and why

Supply a synthetic workbook or formula excerpts with examples that distinguish
these choices. The contract currently exposes only aggregate prior payments and
extra principal. A dated loan history requires extra data beyond that contract.
