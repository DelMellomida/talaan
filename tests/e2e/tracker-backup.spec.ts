import { expect, test } from "@playwright/test";
import { APP_SCENARIO as scenario } from "./fixtures/app-scenario";
import {
  accountRow,
  addAccount,
  addTransaction,
  pesoLabel,
  transactionDescription,
} from "./helpers/tracker";

test.use({ timezoneId: "Asia/Manila" });

for (const [format, label] of [
  ["json", "JSON"],
  ["encrypted", "password-encrypted"],
  ["xlsx", "Excel"],
] as const) {
  test(`${label} backup restores cleared tracker records`, async ({ page }) => {
    const account = scenario.accountNames.checking;
    const expense = scenario.transactions.checkingExpense;
    const passphrase = "demo-only-backup-passphrase";
    await page.clock.setFixedTime(new Date(scenario.fixedTime));
    await page.goto("/app/accounts/");
    await addAccount(page, {
      name: account,
      type: "Checking",
      openingBalance: "1000",
    });
    await page.goto("/app/transactions/");
    await addTransaction(page, {
      ...expense,
      type: "expense",
      account,
      category: "Groceries",
    });

    await page.goto("/app/backup/");
    await page.getByTestId("export-format").selectOption(format);
    if (format === "encrypted") {
      await page.getByTestId("export-passphrase").fill(passphrase);
    }
    const downloading = page.waitForEvent("download");
    await page.getByTestId("export-backup").click();
    const download = await downloading;
    await expect(page.getByTestId("last-backup")).toContainText(
      "Last backup downloaded",
    );

    await page.getByTestId("clear-tracker").click();
    await page.getByTestId("confirm-clear-tracker").click();
    await expect(
      page.getByText("Tracker data cleared.", { exact: true }),
    ).toBeVisible();
    await page.goto("/app/accounts/");
    await expect(
      page.getByRole("heading", { name: "No accounts yet" }),
    ).toBeVisible();

    await page.goto("/app/backup/");
    await page.getByTestId("import-format").selectOption(format);
    await page.getByTestId("import-file").setInputFiles(await download.path());
    const preview = page.getByTestId("preview-import");
    if (format === "encrypted") {
      const password = page.getByTestId("import-passphrase");
      await password.fill("incorrect-demo-password");
      await preview.click();
      await expect(page.getByTestId("import-error")).toContainText(
        "Check the password",
      );
      await expect(page.getByTestId("apply-import")).toHaveCount(0);
      await expect(password).toHaveValue("");
      await password.fill(passphrase);
    }

    await preview.click();
    await expect(page.getByTestId("import-preview")).toContainText(
      "1 accounts, 1 transactions",
    );
    await page.getByTestId("apply-import").click();
    await page.getByTestId("confirm-restore").click();
    await expect(
      page.getByText("Backup restored.", { exact: true }),
    ).toBeVisible();

    await page.goto("/app/transactions/");
    await expect(
      transactionDescription(page, expense.description),
    ).toBeVisible();
    await page.goto("/app/accounts/");
    await expect(
      accountRow(page, account).getByTestId("account-balance"),
    ).toHaveText(pesoLabel(90_000));
  });
}

test("CSV import maps custom columns and previews records before appending", async ({
  page,
}) => {
  const account = scenario.accountNames.checking;
  const description = "QA demo imported expense";
  await page.clock.setFixedTime(new Date(scenario.fixedTime));
  await page.goto("/app/accounts/");
  await addAccount(page, {
    name: account,
    type: "Checking",
    openingBalance: "1000",
  });

  await page.goto("/app/backup/");
  await page.getByTestId("import-format").selectOption("csv");
  await page.getByTestId("import-file").setInputFiles({
    name: "demo.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      `Account,Category,Type,When,Cost,Memo\n${account},Groceries,Expense,${scenario.date},100,${description}\n`,
    ),
  });
  await page.getByTestId("preview-import").click();
  const mapping = page.getByTestId("csv-mapping");
  await mapping.getByTestId("map-date").selectOption({ label: "When" });
  await mapping.getByTestId("map-amount").selectOption({ label: "Cost" });
  await mapping.getByTestId("map-description").selectOption({ label: "Memo" });
  await mapping.getByTestId("preview-csv-mapping").click();
  const sample = page.getByRole("table", { name: "Mapped transaction sample" });
  await expect(
    sample.getByRole("rowheader", { name: description }),
  ).toBeVisible();
  await expect(
    sample.getByRole("cell", { name: pesoLabel(10_000) }),
  ).toBeVisible();
  await page.getByTestId("apply-import").click();
  await expect(
    page.getByText("Records imported.", { exact: true }),
  ).toBeVisible();

  await page.goto("/app/transactions/");
  await expect(transactionDescription(page, description)).toBeVisible();
  await page.goto("/app/accounts/");
  await expect(
    accountRow(page, account).getByTestId("account-balance"),
  ).toHaveText(pesoLabel(90_000));
});
