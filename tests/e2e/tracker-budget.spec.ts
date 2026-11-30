import { expect, test } from "@playwright/test";
import { APP_SCENARIO as scenario } from "./fixtures/app-scenario";
import {
  accountRow,
  addAccount,
  addTransaction,
  pesoLabel,
} from "./helpers/tracker";

test.use({ timezoneId: "Asia/Manila" });

test("an expense moves its category from OK to over budget", async ({
  page,
}) => {
  const account = scenario.accountNames.checking;
  await page.clock.setFixedTime(new Date(scenario.fixedTime));
  await page.goto("/app/accounts/");
  await addAccount(page, {
    name: account,
    type: "Checking",
    openingBalance: "1000",
  });

  await page.goto("/app/budget/");
  const form = page.getByTestId("budget-form");
  await form
    .getByTestId("budget-category")
    .selectOption({ label: "Groceries" });
  await form.getByTestId("budget-amount").fill("80");
  await form.getByTestId("save-budget").click();
  const budget = accountRow(page, "Groceries");
  await expect(budget.getByTestId("budget-status")).toHaveText("OK");

  await page.goto("/app/transactions/");
  await addTransaction(page, {
    ...scenario.transactions.checkingExpense,
    type: "expense",
    account,
    category: "Groceries",
  });

  await page.goto("/app/budget/");
  await expect(budget.getByTestId("budget-status")).toHaveText("Over");
  await expect(
    budget.getByRole("cell", { name: pesoLabel(10_000), exact: true }),
  ).toBeVisible();
  await expect(
    budget.getByRole("cell", { name: pesoLabel(-2_000), exact: true }),
  ).toBeVisible();
  await expect(
    budget.getByRole("cell", { name: "125%", exact: true }),
  ).toBeVisible();
});
