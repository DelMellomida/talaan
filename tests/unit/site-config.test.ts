import { expect, it } from "vitest";
import { site } from "../../src/config/site";

it("keeps the app entry out of the public page list", () => {
  expect(site.appHref).toBe("/app");
  expect(site.publicNav.map(({ href }) => href)).not.toContain(site.appHref);
});
