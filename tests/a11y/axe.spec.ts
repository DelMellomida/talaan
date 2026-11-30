import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { waitForTrackerRoute } from "../e2e/helpers/tracker";
import { builtRoutes } from "../perf/built-routes.mjs";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test("axe reports a missing image alternative in a synthetic fixture", async ({
  page,
}) => {
  await page.setContent(
    '<html lang="en"><title>QA fixture</title><main><img src="data:," /></main></html>',
  );
  const result = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(result.violations.map(({ id }) => id)).toContain("image-alt");
});

for (const route of builtRoutes()) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`no axe violations on ${route} in ${colorScheme} mode`, async ({
      page,
    }, info) => {
      await page.emulateMedia({ colorScheme });
      const response = await page.goto(
        route === "/404" ? "/__qa_missing_route__" : route,
      );
      expect(response?.status()).toBe(route === "/404" ? 404 : 200);
      await page.locator("main").waitFor();
      await waitForTrackerRoute(page, route);
      const result = await new AxeBuilder({ page }).withTags(tags).analyze();
      await info.attach("axe results", {
        body: JSON.stringify(result),
        contentType: "application/json",
      });
      expect(result.violations).toEqual([]);
    });
  }
}
