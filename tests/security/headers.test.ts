import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const headerFile = readFileSync(
  new URL("../../public/_headers", import.meta.url),
  "utf8",
);

function readRules(source: string): Map<string, string[]> {
  const rules = new Map<string, string[]>();
  let entries: string[] | undefined;
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (line.startsWith("/")) {
      if (rules.has(line)) throw new Error(`Duplicate rule: ${line}`);
      entries = [];
      rules.set(line, entries);
    } else {
      if (!entries || !/^\s/.test(line))
        throw new Error(`Invalid rule: ${line}`);
      entries.push(line.trim());
    }
  }
  return rules;
}

const rules = readRules(headerFile);
const siteHeaders = rules.get("/*") ?? [];

function readCsp(headers: string[]): Map<string, string[]> {
  const prefix = "Content-Security-Policy: ";
  const line = headers.find((header) => header.startsWith(prefix));
  if (!line) throw new Error("Missing Content-Security-Policy");
  const directives = new Map<string, string[]>();
  for (const directive of line.slice(prefix.length).split(";")) {
    const [name, ...sources] = directive.trim().split(/\s+/);
    if (!name) continue;
    if (directives.has(name))
      throw new Error(`Duplicate CSP directive: ${name}`);
    directives.set(name, sources);
  }
  return directives;
}

describe("Cloudflare static response headers", () => {
  it("restricts executable content and resources to the same origin", () => {
    const csp = readCsp(siteHeaders);
    for (const directive of [
      "default-src",
      "script-src",
      "style-src",
      "connect-src",
      "img-src",
      "font-src",
    ]) {
      expect(csp.get(directive)).toEqual(["'self'"]);
    }
    for (const directive of [
      "base-uri",
      "object-src",
      "frame-ancestors",
      "frame-src",
      "form-action",
      "script-src-attr",
      "style-src-attr",
      "media-src",
      "worker-src",
      "manifest-src",
    ]) {
      expect(csp.get(directive)).toEqual(["'none'"]);
    }
    expect(new Set([...csp.values()].flat())).toEqual(
      new Set(["'self'", "'none'"]),
    );
  });

  it("preserves security boundaries and separates document and asset caching", () => {
    expect(siteHeaders).toEqual(
      expect.arrayContaining([
        "X-Content-Type-Options: nosniff",
        "X-Frame-Options: DENY",
        "Referrer-Policy: no-referrer",
        "Cross-Origin-Opener-Policy: same-origin",
        "Strict-Transport-Security: max-age=31536000",
        "Cache-Control: no-cache",
      ]),
    );
    expect(
      siteHeaders.find((entry) => entry.startsWith("Permissions-Policy:")),
    ).toContain(
      "geolocation=(), gyroscope=(), microphone=(), payment=(), usb=()",
    );
    expect([...rules.keys()]).toEqual(["/*", "/_astro/*"]);
    expect(rules.get("/_astro/*")).toEqual([
      "! Cache-Control",
      "Cache-Control: public, max-age=31536000, immutable",
    ]);
  });
});
