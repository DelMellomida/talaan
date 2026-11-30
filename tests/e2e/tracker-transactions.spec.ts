import { expect, test, type Locator, type Page } from "@playwright/test";
import { APP_SCENARIO as scenario } from "./fixtures/app-scenario";
import { guardNetwork } from "./helpers/network-guard";
import { accountRow, addAccount, pesoLabel } from "./helpers/tracker";

test.use({ timezoneId: "Asia/Manila" });

type TransactionInput = {
  description: string;
  amountMajorUnits: string;
  account: string;
} & (
  | { type: "income" | "expense"; category: "Salary" | "Groceries" }
  | { type: "transfer" | "debt-payment"; destination: string }
);

function transactionDescription(page: Page, description: string) {
  return page.getByRole("rowheader", { name: description, exact: true });
}

async function addTransaction(page: Page, input: TransactionInput) {
  const form = page.getByTestId("transaction-form");
  await form.getByTestId("transaction-date").fill(scenario.date);
  await form.getByTestId("transaction-description").fill(input.description);
  await form.getByTestId("transaction-type").selectOption(input.type);
  await form
    .getByTestId("transaction-account")
    .selectOption({ label: input.account });
  if ("category" in input) {
    await form
      .getByTestId("transaction-category")
      .selectOption({ label: input.category });
  } else {
    await form
      .getByTestId("transaction-to-account")
      .selectOption({ label: input.destination });
  }
  await form.getByTestId("transaction-amount").fill(input.amountMajorUnits);
  await form.getByTestId("save-transaction").click();
  await expect(transactionDescription(page, input.description)).toBeVisible();
  await expect(form.getByTestId("transaction-description")).toHaveValue("");
}

async function tabTo(page: Page, target: Locator) {
  for (let steps = 0; steps < 40; steps++) {
    if (await target.evaluate((node) => node === document.activeElement))
      return;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

async function enterExpenseWithKeyboard(page: Page) {
  const form = page.getByTestId("transaction-form");
  await expect(form.getByTestId("transaction-date")).toHaveValue(scenario.date);
  const description = form.getByTestId("transaction-description");
  await tabTo(page, description);
  await page.keyboard.type(scenario.transactions.checkingExpense.description);
  await page.keyboard.press("Tab");
  await expect(form.getByTestId("transaction-type")).toBeFocused();
  await expect(form.getByTestId("transaction-type")).toHaveValue("expense");
  await page.keyboard.press("Tab");
  const account = form.getByTestId("transaction-account");
  await expect(account).toBeFocused();
  await page.keyboard.press("Home");
  const choices = await account.locator("option").count();
  for (let step = 0; step < choices; step++) {
    if (
      (await account.locator("option:checked").textContent()) ===
      scenario.accountNames.checking
    )
      break;
    await page.keyboard.press("ArrowDown");
  }
  await expect(account.locator("option:checked")).toHaveText(
    scenario.accountNames.checking,
  );
  await page.keyboard.press("Tab");
  const category = form.getByTestId("transaction-category");
  await expect(category).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(category.locator("option:checked")).toHaveText("Groceries");
  await page.keyboard.press("Tab");
  await expect(form.getByTestId("transaction-amount")).toBeFocused();
  await page.keyboard.type(
    scenario.transactions.checkingExpense.amountMajorUnits,
  );
  await page.keyboard.press("Control+Enter");
  await expect(
    transactionDescription(
      page,
      scenario.transactions.checkingExpense.description,
    ),
  ).toBeVisible();
  await expect(description).toBeFocused();
}

test("all transaction types update persistent account and dashboard totals", async ({
  baseURL,
  context,
  page,
}) => {
  if (!baseURL)
    throw new Error("The tracker test needs its same-origin preview URL.");
  const violations = await guardNetwork(context, new URL(baseURL).origin);
  await page.clock.setFixedTime(new Date(scenario.fixedTime));
  await page.goto("/app/");
  await page.getByRole("link", { name: "Add an account", exact: true }).click();
  const { accountNames, openingMajorUnits, transactions, expectedMinorUnits } =
    scenario;

  await addAccount(page, {
    name: accountNames.checking,
    type: "Checking",
    openingBalance: openingMajorUnits.checking,
  });
  await addAccount(page, {
    name: accountNames.savings,
    type: "Savings",
    openingBalance: openingMajorUnits.savings,
  });
  await addAccount(page, {
    name: accountNames.card,
    type: "Credit Card",
    openingBalance: openingMajorUnits.card,
    card: { limit: scenario.cardLimitMajorUnits, dueDay: scenario.cardDueDay },
  });

  const trackerLink = (name: string) =>
    page
      .getByRole("navigation", { name: "Tracker screens" })
      .getByRole("link", { name, exact: true });
  await trackerLink("Transactions").click();
  await enterExpenseWithKeyboard(page);
  await addTransaction(page, {
    ...transactions.income,
    type: "income",
    account: accountNames.checking,
    category: "Salary",
  });
  await addTransaction(page, {
    ...transactions.transfer,
    type: "transfer",
    account: accountNames.checking,
    destination: accountNames.savings,
  });
  await addTransaction(page, {
    ...transactions.cardExpense,
    type: "expense",
    account: accountNames.card,
    category: "Groceries",
  });
  await trackerLink("Accounts").click();
  await expect(
    accountRow(page, accountNames.card).getByTestId("account-balance"),
  ).toHaveText(pesoLabel(12_000));

  await trackerLink("Transactions").click();
  await addTransaction(page, {
    ...transactions.debtPayment,
    type: "debt-payment",
    account: accountNames.checking,
    destination: accountNames.card,
  });
  await page.reload();
  await expect(page.getByTestId("transaction-row-description")).toHaveCount(5);

  await trackerLink("Accounts").click();
  for (const [name, balance] of [
    [accountNames.checking, expectedMinorUnits.checkingBalance],
    [accountNames.savings, expectedMinorUnits.savingsBalance],
    [accountNames.card, expectedMinorUnits.cardOwed],
  ] as const) {
    await expect(
      accountRow(page, name).getByTestId("account-balance"),
    ).toHaveText(pesoLabel(balance));
  }

  await trackerLink("Dashboard").click();
  await expect(page.getByTestId("selected-month")).toHaveValue("2025-01");
  const metrics = [
    ["dashboard-assets", pesoLabel(expectedMinorUnits.totalAssets)],
    ["dashboard-liabilities", pesoLabel(expectedMinorUnits.cardOwed)],
    ["dashboard-net-worth", pesoLabel(expectedMinorUnits.netWorth)],
    ["dashboard-income", `+${pesoLabel(expectedMinorUnits.income)}`],
    ["dashboard-expenses", pesoLabel(expectedMinorUnits.expenses)],
    ["dashboard-debt-payments", pesoLabel(expectedMinorUnits.debtPayments)],
    ["dashboard-net-cash-flow", pesoLabel(expectedMinorUnits.netCashFlow)],
  ] as const;
  for (const [id, value] of metrics) {
    await expect(page.getByTestId(id)).toHaveText(value);
  }

  await page.getByTestId("selected-month").fill("2024-12");
  await expect(page.getByTestId("dashboard-expenses")).toHaveText(pesoLabel(0));
  await page.getByTestId("selected-month").fill("2025-01");
  await expect(page.getByTestId("dashboard-expenses")).toHaveText(
    pesoLabel(expectedMinorUnits.expenses),
  );
  expect([...violations]).toEqual([]);
});
