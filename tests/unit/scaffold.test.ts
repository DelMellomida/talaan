import { expect, it } from "vitest";
import config from "../../astro.config.mjs";

it("outputs a static site", () => {
  expect(config.output).toBe("static");
});
