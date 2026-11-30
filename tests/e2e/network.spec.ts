import { expect, test } from "@playwright/test";
import { builtRoutes } from "../perf/built-routes.mjs";
import { guardNetwork } from "./helpers/network-guard";
import { waitForTrackerRoute } from "./helpers/tracker";

test("privacy guard records and blocks an attempted third-party request", async ({
  context,
  page,
}) => {
  const origin = "http://qa.invalid";
  const external = "https://third-party.invalid/image.png";
  await context.route(`${origin}/`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<title>QA fixture</title>",
    }),
  );
  const violations = await guardNetwork(context, origin);
  await page.goto(origin);
  const response = page.waitForEvent(
    "requestfailed",
    (request) => request.url() === external,
  );
  await page.evaluate((url) => {
    const image = document.createElement("img");
    image.src = url;
    document.body.append(image);
  }, external);
  await response;
  expect([...violations]).toEqual([`GET ${external}`]);
});

for (const route of builtRoutes()) {
  test(`no third-party requests on ${route}`, async ({
    context,
    page,
    baseURL,
  }) => {
    if (!baseURL)
      throw new Error("The browser harness requires a same-origin base URL.");
    const origin = new URL(baseURL).origin;
    const violations = await guardNetwork(context, origin);
    const response = await page.goto(
      route === "/404" ? "/__qa_missing_route__" : route,
    );
    expect(response?.status()).toBe(route === "/404" ? 404 : 200);
    await page.locator("main").waitFor();
    await waitForTrackerRoute(page, route);
    expect([...violations]).toEqual([]);
  });
}
