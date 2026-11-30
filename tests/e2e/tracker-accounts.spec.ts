import { expect, test } from "@playwright/test";
import { accountRow, addAccount } from "./helpers/tracker";

const accountKinds = [
  "Cash",
  "Checking",
  "Savings",
  "Investment",
  "Credit Card",
  "Loan",
] as const;

test("all six account types can be created and survive reload", async ({
  page,
}) => {
  await page.goto("/app/accounts/");
  for (const type of accountKinds) {
    const name = `QA Demo ${type}`;
    await addAccount(page, {
      name,
      type,
      openingBalance: "0",
      ...(type === "Credit Card"
        ? { card: { limit: "1000", dueDay: "20" } }
        : {}),
    });
    await expect(
      accountRow(page, name).getByRole("cell", { name: type, exact: true }),
    ).toBeVisible();
  }

  await page.reload();
  await expect(page.getByTestId("account-row-name")).toHaveCount(
    accountKinds.length,
  );
  for (const type of accountKinds) {
    await expect(
      accountRow(page, `QA Demo ${type}`).getByRole("cell", {
        name: type,
        exact: true,
      }),
    ).toBeVisible();
  }
});
