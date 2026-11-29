import { BACKUP_VERSION, type BackupV1 } from "../../../src/contracts/backup";

export const DEMO_BACKUP = {
  format: "talaan-backup",
  version: BACKUP_VERSION,
  exportedAt: "2025-01-31T12:00:00.000Z",
  data: {
    accounts: [
      {
        id: "fixture-checking",
        name: "Demo Checking",
        kind: "checking",
        accountTypeId: "fixture-checking-type",
        openingBalance: 100_000,
      },
    ],
    transactions: [
      {
        id: "fixture-income",
        date: "2025-01-02",
        type: "income",
        description: "Demo salary",
        accountId: "fixture-checking",
        categoryId: "fixture-salary",
        amount: 45_000,
      },
    ],
    loans: [],
    budgets: [],
    goals: [],
    settings: {
      currencyCode: "PHP",
      currencySymbol: "₱",
      numberLocale: "en-PH",
      dateFormat: "YYYY-MM-DD",
      budgetPeriodStartDay: 1,
      payCycleDays: [15, 30],
      categories: [
        {
          id: "fixture-salary",
          name: "Demo salary",
          kind: "income",
          archived: false,
        },
      ],
      salaryCategoryIds: ["fixture-salary"],
      accountTypes: [
        { id: "fixture-checking-type", label: "Checking", kind: "checking" },
      ],
      dashboardWidgets: [{ id: "net-worth", visible: true }],
      theme: "system",
      accentColor: "#1D3FAE",
    },
  },
} satisfies BackupV1;
