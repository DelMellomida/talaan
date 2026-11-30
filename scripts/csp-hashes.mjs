import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, sep } from "node:path";
import { argv } from "node:process";
import { fileURLToPath, pathToFileURL, URL } from "node:url";
import { parse } from "parse5";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const sourceHeaders = readFileSync(
  new URL("../public/_headers", import.meta.url),
  "utf8",
);
const manifestPath = new URL("../.astro/csp-manifest.json", import.meta.url);
const csp = "Content-Security-Policy";
const designPreview = argv.includes("--design-preview");
const appFiles = new Set([
  "app/index.html",
  ...[
    "accounts",
    "backup",
    "budget",
    "goals",
    "loans",
    "monthly",
    "net-worth",
    "settings",
    "transactions",
  ].map((screen) => `app/${screen}/index.html`),
]);
const designFile = "_design/index.html";
const jsonLdFiles = new Set([
  "index.html",
  ...["about", "faq", "features", "guides", "how-it-works", "privacy"].map(
    (page) => `${page}/index.html`,
  ),
  ...[
    "build-a-monthly-budget",
    "move-from-excel",
    "track-a-credit-card",
    "track-a-loan",
    "understand-net-worth",
  ].map((slug) => `guides/${slug}/index.html`),
]);

// Known Astro framework output. Review upstream bytes before changing these entries.
const versions = {
  astro: "7.4.13",
  "@astrojs/preact": "6.1.6",
  "@astrojs/runtime": "0.1.2",
};
const framework = {
  island: {
    tag: "script",
    count: 1,
    digest: "xKBggZ2csD5Lp4tQr9izOLUTCZc1Nf4gged/rUHQ2+Y=",
    source: "@astrojs/runtime: dist/internal/server/astro-island.prebuilt.js",
  },
  display: {
    tag: "style",
    count: 1,
    digest: "vv9IoKo7BSLbWcUHr3tNmfNVmm5L/9Cfn2H6LMk7/ow=",
    source: "@astrojs/runtime: dist/internal/server/astro-island-styles.js",
  },
  only: {
    tag: "script",
    count: 1,
    digest: "Y8t0ntteBwH+PqGKUyjWW3CAk+BNJKSoQc0xZ68FjhM=",
    source: "@astrojs/runtime: dist/internal/client/only.prebuilt.js",
  },
  load: {
    tag: "script",
    count: 1,
    digest: "1BvDVWLr3QCC20uHhUDi27eDFVJpk1uMQJGIWKUks2I=",
    source: "@astrojs/runtime: dist/internal/client/load.prebuilt.js",
  },
};

const astroPackage = new URL(import.meta.resolve("astro/package.json"));
const runtimeEntry = createRequire(astroPackage).resolve("@astrojs/runtime");
const packageFiles = {
  astro: astroPackage,
  "@astrojs/preact": new URL(
    import.meta.resolve("@astrojs/preact/package.json"),
  ),
  "@astrojs/runtime": new URL("../package.json", pathToFileURL(runtimeEntry)),
};
for (const [name, expected] of Object.entries(versions)) {
  const installed = JSON.parse(readFileSync(packageFiles[name], "utf8"));
  if (installed.version !== expected)
    throw new Error(`Review CSP exceptions for ${name}@${installed.version}`);
}

function verifyHtml(file, allowed) {
  const html = readFileSync(join(dist, file), "utf8");
  const pending = [
    parse(html, {
      sourceCodeLocationInfo: true,
      onParseError(error) {
        throw new Error(`${file}:${error.startLine}: ${error.code}`);
      },
    }),
  ];
  const seen = new Map();
  let jsonLdCount = 0;

  for (const node of pending) {
    pending.push(
      ...(node.childNodes ?? []),
      ...(node.content?.childNodes ?? []),
    );
    const attrs = node.attrs ?? [];
    const forbidden = attrs.find(
      ({ name }) => name === "style" || name.startsWith("on"),
    );
    if (forbidden)
      throw new Error(`${file}: inline ${forbidden.name} attribute`);

    const tag = node.tagName;
    if (tag !== "script" && tag !== "style") continue;

    const { startTag, endTag } = node.sourceCodeLocation;
    if (!endTag) throw new Error(`${file}: unclosed <${tag}> element`);
    // The browser normalizes HTML line endings before hashing element text.
    const body = html
      .slice(startTag.endOffset, endTag.startOffset)
      .replace(/\r\n?/g, "\n");
    const type = attrs
      .find(({ name }) => name === "type")
      ?.value.trim()
      .toLowerCase();
    if (tag === "script" && type === "application/ld+json") {
      if (!jsonLdFiles.has(file) || body.includes("<") || ++jsonLdCount > 1) {
        throw new Error(`${file}: invalid placement or encoding of JSON-LD`);
      }
      JSON.parse(body);
      continue;
    }
    if (tag === "script" && !body && attrs.some(({ name }) => name === "src"))
      continue;

    const digest = createHash("sha256").update(body).digest("base64");
    const approved = allowed.find(
      (entry) => entry.tag === tag && entry.digest === digest,
    );
    if (!approved || attrs.length)
      throw new Error(`${file}: unexpected inline <${tag}> (sha256-${digest})`);
    const count = (seen.get(approved) ?? 0) + 1;
    if (count > approved.count)
      throw new Error(`${file}: repeated inline <${tag}> (sha256-${digest})`);
    seen.set(approved, count);
  }

  for (const approved of allowed) {
    if (seen.get(approved) !== approved.count)
      throw new Error(`${file}: missing ${approved.source}`);
  }
  if (jsonLdFiles.has(file) && !jsonLdCount)
    throw new Error(`${file}: missing JSON-LD`);
}

function validateHeaderRules(headers) {
  const paths = new Set();
  for (const line of headers.split(/\r?\n/)) {
    if (line.length > 2000)
      throw new Error("Cloudflare Pages header line exceeds 2,000 characters");
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (/^\/\S*$/.test(line)) {
      if (paths.has(line))
        throw new Error(`Duplicate Cloudflare Pages header rule for ${line}`);
      paths.add(line);
    } else if (!paths.size || !/^[ \t]+(?:! [\w-]+|[\w-]+: .+)$/.test(line)) {
      throw new Error(`Malformed Cloudflare Pages header rule: ${line}`);
    }
  }
  if (paths.size > 100)
    throw new Error("Cloudflare Pages supports at most 100 header rules");
}

const baselineRules = sourceHeaders.trimEnd().split(/\r?\n\r?\n/);
const globalRules = baselineRules.find((rule) => /^\/\*\r?\n/.test(rule));
const baseline = globalRules?.match(
  /^ {2}Content-Security-Policy: ([^\r\n]+)$/m,
)?.[1];
const cspLines = sourceHeaders.match(
  /^\s+(?:! )?Content-Security-Policy\b.*$/gim,
);
if (!baseline || cspLines?.length !== 1)
  throw new Error("Expected one CSP baseline in public/_headers");

const directives = baseline
  .split(";")
  .map((item) => item.trim())
  .filter(Boolean);
const sameOrigin = [
  "default-src",
  "script-src",
  "style-src",
  "connect-src",
  "img-src",
  "font-src",
];
const denied = [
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
];
if (
  directives.length !== sameOrigin.length + denied.length ||
  !sameOrigin.every((name) => directives.includes(`${name} 'self'`)) ||
  !denied.every((name) => directives.includes(`${name} 'none'`))
) {
  throw new Error("Unexpected CSP baseline directive or source");
}

const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
  .map((entry) =>
    relative(dist, join(entry.parentPath, entry.name)).split(sep).join("/"),
  )
  .sort();
const required = ["404.html", ...appFiles, ...jsonLdFiles];
if (designPreview) required.push(designFile);
for (const file of required) {
  if (!files.includes(file)) throw new Error(`Missing built HTML: ${file}`);
}
if (
  !designPreview &&
  files.some((file) => /^_design(?:\/|\.html$)/.test(file))
) {
  throw new Error("The production build contains the developer design route");
}

const overrides = [];
const pages = files.map((file) => {
  const allowed = appFiles.has(file)
    ? [framework.display, framework.only, framework.island]
    : file === designFile
      ? [framework.display, framework.load, framework.island]
      : [];
  verifyHtml(file, allowed);

  const directory = file.endsWith("/index.html");
  const terminal =
    file === "index.html"
      ? "/"
      : directory
        ? `/${file.slice(0, -"index.html".length)}`
        : `/${file.slice(0, -".html".length)}`;
  const redirects = directory
    ? [terminal.slice(0, -1), `/${file}`]
    : [`/${file}`];
  if (allowed.length) {
    const policy = directives
      .map((directive) => {
        const [name] = directive.split(" ");
        const hashes = allowed
          .filter(({ tag }) => name === `${tag}-src`)
          .map(({ digest }) => `'sha256-${digest}'`)
          .sort();
        return [directive, ...new Set(hashes)].join(" ");
      })
      .join("; ");
    overrides.push(`${terminal}\n  ! ${csp}\n  ${csp}: ${policy}`);
  }
  return { file, terminal, redirects, inline: allowed };
});

const headers = [sourceHeaders.trimEnd(), ...overrides].join("\n\n") + "\n";
validateHeaderRules(headers);
const manifest =
  JSON.stringify({ versions, designPreview, pages }, null, 2) + "\n";
const outputs = [
  [join(dist, "_headers"), headers],
  [manifestPath, manifest],
];
for (const [path, content] of outputs) {
  if (argv.includes("--check")) {
    if (readFileSync(path, "utf8") !== content)
      throw new Error(`${path} disagrees with the built pages`);
  } else {
    writeFileSync(path, content);
  }
}
