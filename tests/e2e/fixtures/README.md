# Browser fixture plan

- Playwright creates a fresh browser context per test. Start repeated destructive or restore scenarios in a fresh context as well. A fresh context means an empty IndexedDB for the app's origin and avoids closing or overwriting a user's database.
- Seed through the production backup import flow once App UI exposes that screen. Use `DEMO_BACKUP` as the deterministic JSON payload. Its accounts, descriptions, and dates are fabricated, balances use minor units, and IDs and dates stay fixed.
- Once App UI offers one-click demo clear and backup import, add helpers using the supported controls, verify one-click clear separately, and add separate round-trip fixtures for CSV, XLSX and encrypted JSON. Avoid assumptions about Dexie table names or test-only production APIs.
- The static harness checks every emitted HTML route, including the app entry when built. For client-side app screens, run the same network guard around navigation and interactions once App UI hands over its screen and control map.
- Use `APP_SCENARIO` for the first account and transaction flows. It provides major-unit form inputs and separately stated centavo expectations for balances and cash flow. Set the page's fixed clock before first navigation and use the same explicit transaction date across the scenario.
