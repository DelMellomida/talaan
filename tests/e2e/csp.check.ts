import { readFileSync, readdirSync } from "node:fs";
import { expect, test, type APIResponse, type Page } from "@playwright/test";
import {
  headersForPath,
  parseStaticHeaders,
} from "../helpers/static-headers.mjs";
import { APP_SCENARIO } from "./fixtures/app-scenario";
import { waitForTrackerRoute } from "./helpers/tracker";

type ManifestPage = {
  terminal: string;
  redirects: string[];
  inline: { tag: "script" | "style"; digest: string }[];
};

const manifest: { designPreview: boolean; pages: ManifestPage[] } = JSON.parse(
  readFileSync(".astro/csp-manifest.json", "utf8"),
);
const baseline = parseStaticHeaders(readFileSync("public/_headers", "utf8"));
const policyHeader = "content-security-policy";

function directives(policy: string) {
  return policy
    .split(";")
    .map((part) => part.trim().split(/\s+/))
    .filter(([name]) => name);
}

function normalizedPolicy(parts: string[][]) {
  return parts
    .map(([name, ...sources]) => [name, ...sources.sort()].join(" "))
    .sort();
}

function expectStaticHeaders(
  response: APIResponse,
  route: string,
  inline: ManifestPage["inline"] = [],
) {
  const expected = headersForPath(baseline, route);
  const securityHeaders = response.headersArray();
  const policies = securityHeaders.filter(
    ({ name }) => name.toLowerCase() === policyHeader,
  );
  expect(policies, route).toHaveLength(1);
  const parts = directives(expected[policyHeader]);
  for (const part of parts) {
    const digests = inline
      .filter(({ tag }) => part[0] === `${tag}-src`)
      .map(({ digest }) => `'sha256-${digest}'`);
    part.push(...new Set(digests));
  }
  expect(normalizedPolicy(directives(policies[0].value)), route).toEqual(
    normalizedPolicy(parts),
  );
  for (const [name, value] of Object.entries(expected)) {
    if (name !== policyHeader)
      expect(response.headers()[name], `${route} ${name}`).toBe(value);
  }
}

test("header attachments are ordered, detached case-insensitively, and isolated per request", () => {
  const rules = parseStaticHeaders(`/*
  Cache-Control: no-cache
  Content-Security-Policy: default-src 'self'
/app/
  ! content-security-policy
  Content-Security-Policy: default-src 'none'
  X-Demo: first
/app/
  X-Demo: second
/_astro/*
  ! Cache-Control
  cache-control: immutable
`);
  const app = headersForPath(rules, "/app/");
  expect(app).toEqual({
    "cache-control": "no-cache",
    [policyHeader]: "default-src 'none'",
    "x-demo": "first, second",
  });
  expect(headersForPath(rules, "/_astro/main.css")["cache-control"]).toBe(
    "immutable",
  );
  delete app[policyHeader];
  for (const route of ["/", "/app/missing", "/apps/"]) {
    expect(headersForPath(rules, route)).toEqual({
      "cache-control": "no-cache",
      [policyHeader]: "default-src 'self'",
    });
  }
});

test("all built pages and aliases preserve their exact effective headers", async ({
  request,
}) => {
  expect(manifest.pages.map(({ terminal }) => terminal)).toContain("/app/");
  for (const { terminal, redirects, inline } of manifest.pages) {
    for (const alias of redirects) {
      const response = await request.get(alias, { maxRedirects: 0 });
      expect([301, 308], alias).toContain(response.status());
      const target = new URL(response.headers().location, response.url());
      expect(target.href, alias).toBe(new URL(terminal, response.url()).href);
      await response.dispose();
    }
    const routes = inline.length
      ? [terminal, `${terminal}?mode=review`]
      : [terminal];
    for (const route of routes) {
      const response = await request.get(route, { maxRedirects: 0 });
      expect(response.status(), route).toBe(200);
      expect(response.headers()["content-type"], route).toContain("text/html");
      expectStaticHeaders(response, terminal, inline);
      await response.dispose();
    }
  }
});

test("neighboring 404s use baseline CSP and preserve fingerprinted asset MIME", async ({
  request,
}) => {
  const css = readdirSync("dist/_astro").find((name) => name.endsWith(".css"));
  expect(css).toBeDefined();
  const asset = `/_astro/${css}`;
  const response = await request.get(asset);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/css");
  expectStaticHeaders(response, asset);
  await response.dispose();

  const missing = [
    "/app/missing",
    "/apps/",
    "/_design/missing",
    "/_design-other/",
  ];
  if (!manifest.designPreview) {
    expect(
      manifest.pages.some(({ terminal }) => terminal === "/_design/"),
    ).toBe(false);
    missing.push("/_design", "/_design/", "/_design/index.html");
  }
  for (const route of missing) {
    const notFound = await request.get(route, { maxRedirects: 0 });
    expect(notFound.status(), route).toBe(404);
    expectStaticHeaders(notFound, route);
    await notFound.dispose();
  }

  const after404 = await request.get(asset);
  expect(after404.status()).toBe(200);
  expect(after404.headers()["content-type"]).toContain("text/css");
  expectStaticHeaders(after404, asset);
  await after404.dispose();
});

async function monitorCsp(page: Page) {
  const violations: string[] = [];
  await page.exposeFunction("recordCspViolation", (directive: string) => {
    violations.push(directive);
  });
  await page.addInitScript(() => {
    document.addEventListener(
      "securitypolicyviolation",
      ({ effectiveDirective }) => {
        Reflect.get(window, "recordCspViolation")(effectiveDirective);
      },
    );
  });
  return violations;
}

test("tracker screens and chart table controls hydrate without CSP violations", async ({
  page,
}) => {
  const violations = await monitorCsp(page);
  const consoleViolations: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy/i.test(message.text()))
      consoleViolations.push(message.text());
  });
  await page.clock.setFixedTime(new Date(APP_SCENARIO.fixedTime));
  await page.goto("/app/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /\bnoindex\b/,
  );
  await page.getByTestId("load-demo").click();
  await expect(page.getByRole("region", { name: "Demo data" })).toBeVisible();

  const charts = new Set([
    "/app/",
    "/app/budget/",
    "/app/monthly/",
    "/app/net-worth/",
  ]);
  for (const { terminal } of manifest.pages) {
    const tracker = terminal.startsWith("/app/");
    if (!tracker && terminal !== "/_design/") continue;
    const response = await page.goto(terminal);
    expect(response?.status(), terminal).toBe(200);
    if (tracker) await waitForTrackerRoute(page, terminal);
    if (terminal === "/_design/") {
      await page.getByRole("tab", { name: "Chart" }).click();
    }
    if (charts.has(terminal) || terminal === "/_design/") {
      const chart = page.locator(".ui-chart");
      await expect(chart.locator(".ui-chart-visual")).toBeVisible();
      await chart.getByRole("button", { name: "Show data table" }).click();
      await expect(
        chart.getByRole("button", { name: "Hide data table" }),
      ).toHaveAttribute("aria-expanded", "true");
      await expect(chart.getByRole("table")).toBeVisible();
    }
  }
  expect(violations).toEqual([]);
  expect(consoleViolations).toEqual([]);
});

test("the response policy blocks an unapproved inline script in a disposable page", async ({
  page,
  request,
}) => {
  const home = await request.get("/");
  const policy = home.headers()[policyHeader];
  expect(policy).toBeTruthy();
  const violations = await monitorCsp(page);
  const route = "/__qa_csp_marker__";
  await page.route(`**${route}`, (intercepted) =>
    intercepted.fulfill({
      contentType: "text/html",
      headers: { [policyHeader]: policy },
      body: '<!doctype html><script>document.documentElement.dataset.executed = "yes"</script>',
    }),
  );
  await page.goto(route);
  await expect.poll(() => violations).toContain("script-src-elem");
  expect(await page.locator("html").getAttribute("data-executed")).toBeNull();
});
