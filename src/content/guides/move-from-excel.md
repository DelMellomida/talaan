---
title: "How do you move tracker records from Excel?"
description: "Check the workbook layout, review imported account and transaction rows, and keep a backup before switching to your browser."
lastUpdated: "2026-11-30"
---

Use the Excel tracker import for the supported workbook layout. It reads the Transactions, Accounts, Loans, and Budget sheets. Preview the records first and keep the original workbook in case you need to check a skipped or rejected value.

## What should you check before confirming?

Check dates, amounts, account names, and categories. Match missing categories in Settings before importing. Account Notes are skipped by the importer. Keep them in the original workbook if you still need them.

For example, suppose the workbook has a Cash account with a ₱5,000 opening balance and one ₱350 grocery Expense charged to Cash. Confirm both amounts in the preview. After import, the Cash balance should be ₱4,650 and the expense should appear under Groceries in its recorded month.

## What if your workbook uses another layout?

Export a transaction sheet as CSV and use the CSV column-mapping preview. Add the corresponding accounts and categories in the tracker first. Check that the date, transaction type, account, and amount columns map to the intended fields. Review the preview and correct any problems before importing.

After you compare the imported balances with the workbook, download a tracker backup for later restores. A CSV transaction file is useful for moving rows, while a full tracker backup also carries settings and the rest of your records.

[Open the tracker](/app) and look for Backup & Import. [Read how browser storage works](/privacy) before relying on it as your only copy.
