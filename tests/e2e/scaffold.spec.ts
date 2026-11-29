import { expect, test } from "@playwright/test";

test("Chromium renders local HTML", async ({ page }) => {
  await page.setContent("<h1>Playwright smoke test</h1>");
  await expect(page.getByRole("heading")).toHaveText("Playwright smoke test");
});
