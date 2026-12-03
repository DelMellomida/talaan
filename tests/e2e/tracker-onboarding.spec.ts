import { expect, test } from "@playwright/test";
import { APP_SCENARIO } from "./fixtures/app-scenario";

test.use({ timezoneId: "Asia/Manila" });

test("demo onboarding labels records, persists across reload, and clears them", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(APP_SCENARIO.fixedTime));
  await page.goto("/app/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /\bnoindex\b/,
  );
  await expect(
    page.getByRole("heading", { name: "Start tracking your balances" }),
  ).toBeVisible();
  await page.getByTestId("load-demo").click();

  await expect(page.getByRole("region", { name: "Demo data" })).toContainText(
    "excluded from your backups",
  );
  const trackerNav = page.getByRole("navigation", { name: "Tracker screens" });
  await trackerNav.getByRole("link", { name: "Accounts" }).click();
  await expect(page.getByTestId("account-row-name").first()).toContainText(
    "(Demo)",
  );
  await page.reload();
  await expect(page.getByTestId("account-row-name").first()).toContainText(
    "(Demo)",
  );

  await page.getByTestId("clear-demo").click();
  await expect(page.getByTestId("account-row-name")).toHaveCount(0);
  await expect(page.getByTestId("clear-demo")).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("account-form")).toBeVisible();
  await expect(page.getByTestId("account-row-name")).toHaveCount(0);
});
