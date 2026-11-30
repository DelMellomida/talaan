import { expect, test } from "@playwright/test";
import { APP_SCENARIO as scenario } from "./fixtures/app-scenario";
import {
  accountRow,
  addAccount,
  addTransaction,
  pesoLabel,
} from "./helpers/tracker";

test.use({ timezoneId: "Asia/Manila" });

test("a debt payment lowers the balance of a linked loan", async ({ page }) => {
  const loanName = "QA Demo Loan";
  await page.clock.setFixedTime(new Date(scenario.fixedTime));
  await page.goto("/app/accounts/");
  await addAccount(page, {
    name: scenario.accountNames.checking,
    type: "Checking",
    openingBalance: "1000",
  });

  await page.getByTestId("account-type").selectOption({ label: "Loan" });
  await page.getByTestId("add-loan-link").click();
  await page.getByTestId("loan-account-name").fill(loanName);
  await page.getByTestId("loan-opening-balance").fill("1200");
  await page.getByTestId("loan-principal").fill("1200");
  await page.getByTestId("loan-term").fill("12");
  await page.getByTestId("save-loan").click();

  const loan = accountRow(page, loanName);
  await expect(
    loan.getByRole("cell", { name: pesoLabel(10_000), exact: true }),
  ).toBeVisible();
  await expect(loan.getByTestId("loan-balance")).toHaveText(pesoLabel(120_000));

  await page.goto("/app/transactions/");
  await addTransaction(page, {
    type: "debt-payment",
    account: scenario.accountNames.checking,
    destination: loanName,
    description: "QA demo loan payment",
    amountMajorUnits: "100",
  });

  await page.goto("/app/loans/");
  await expect(
    loan.getByRole("cell", { name: "1", exact: true }),
  ).toBeVisible();
  await expect(loan.getByTestId("loan-balance")).toHaveText(pesoLabel(110_000));
  await page.goto("/app/accounts/");
  await expect(
    accountRow(page, loanName).getByTestId("account-balance"),
  ).toHaveText(pesoLabel(110_000));
});
