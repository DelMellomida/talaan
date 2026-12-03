import { describe, expect, it } from "vitest";
import { isPublicPage } from "./built-routes.mjs";

describe("Lighthouse route selection", () => {
  it.each(["/app", "/app/", "/app/accounts/", "/_design", "/_design/", "/404"])(
    "excludes the non-public route %s",
    (route) => expect(isPublicPage(route)).toBe(false),
  );

  it.each([
    "/",
    "/about/",
    "/guides/example/",
    "/apple/",
    "/_design-not-preview/",
  ])("keeps the public route %s", (route) =>
    expect(isPublicPage(route)).toBe(true),
  );
});
