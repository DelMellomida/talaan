# ADR 006 — CSP/build integration for strict Cloudflare headers

**Status:** Proposed (awaiting Security review and human approval)

**Date:** 2026-11-30

## Context

The Phase 1 security policy (`public/_headers`) enforces a strict Content-Security-Policy:

```
Content-Security-Policy: default-src 'self'; base-uri 'none'; object-src 'none';
  frame-ancestors 'none'; frame-src 'none'; form-action 'none';
  script-src 'self'; script-src-attr 'none';
  style-src 'self'; style-src-attr 'none';
  connect-src 'self'; img-src 'self'; font-src 'self';
  media-src 'none'; worker-src 'none'; manifest-src 'none'
```

This policy:
- Allows only same-origin external scripts and styles (`'self'`)
- Blocks all inline script execution (`script-src` without `'unsafe-inline'`, hashes, or nonces)
- Blocks all inline style attributes and `<style>` elements (`style-src` without `'unsafe-inline'`, hashes, or nonces)
- Blocks inline event handlers (`script-src-attr 'none'`)
- Blocks inline style attributes (`style-src-attr 'none'`)

The current Astro 7 build emits several categories of inline content that violate this policy:

| Category | Location | Example |
|----------|----------|---------|
| Component-scoped `<style>` | Every page | `<style>.page-heading[data-astro-cid-xyz]{...}</style>` |
| JSON-LD `<script type="application/ld+json">` | Every page | Structured data (non-executable, but still a `<script>` element) |
| Astro island hydration runtime | `/_design/` and future `/app/` | Multiple inline `<script>` tags for island hydration |
| Island inline styles | `/_design/` | `<style>astro-island,astro-slot,astro-static-slot{display:contents}</style>` |

## Decision

We will **externalize all authored scripts and styles** and **scope exact hash-based exceptions only for Astro's required island hydration runtime**.

### 1. Externalize component-scoped CSS

Astro's component-scoped `<style>` blocks are emitted inline by default. We will configure Astro to extract all CSS to external files using `build.inlineStylesheets: 'never'` (or the equivalent Vite/Rolldown config). This moves all component styles into fingerprinted `/_astro/*.css` files that are covered by `style-src 'self'`.

### 2. JSON-LD structured data

`<script type="application/ld+json">` elements are not executable JavaScript — they carry structured data. The CSP `script-src` directive does not apply to non-executable script types. However, to avoid any ambiguity and to keep the HTML clean, we will serialize JSON-LD into a separate `.json` endpoint and reference it via `<link rel="preload" as="fetch" crossorigin>` or keep the inline approach since `type="application/ld+json"` is explicitly excluded from script execution by browsers. **Decision: keep inline JSON-LD** — it is non-executable and does not violate `script-src 'self'`.

### 3. Astro island hydration runtime

The `/_design/` page (and future `/app/` islands) require inline hydration scripts emitted by Astro's island renderer. These are executable and cannot be easily externalized without significant architectural changes.

**Approach:** Generate SHA-256 hashes of each distinct inline hydration script at build time and inject them into the Cloudflare `_headers` as `'sha256-<hash>'` entries in `script-src`. This keeps the strict policy intact — only the exact bytes produced by the current build are permitted.

Implementation steps:
- Add a build hook (Astro integration or Vite plugin) that scans `dist/**/*.html` for inline `<script>` elements without `type="application/ld+json"`.
- Compute SHA-256 hashes of their exact content.
- Deduplicate hashes across all pages.
- Generate a `_headers` snippet with `script-src 'self' 'sha256-<hash1>' 'sha256-<hash2>' ...` for the affected routes (initially `/_design/`, later `/app/*`).
- Merge this snippet with the base `public/_headers` at build time (Astro copies `public/_headers` to `dist/_headers`; we append the hash entries).

### 4. Island inline styles

The `<style>astro-island,astro-slot,astro-static-slot{display:contents}</style>` is emitted by Astro's island renderer. We will:
- Check if this can be moved to a global stylesheet (preferred).
- If not, compute its hash and add a `'sha256-<hash>'` entry to `style-src` for the affected routes.

### 5. No `'unsafe-inline'`, no nonces

We will not use `'unsafe-inline'` or CSP nonces. Nonces require server-side template integration (Cloudflare Workers Static Assets does not rewrite HTML). Hashes are static, verifiable, and work with the static hosting model.

## Consequences

### Positive
- Strict CSP header policy is preserved — no weakening for build convenience.
- Hash-based exceptions are minimal, auditable, and tied to exact build output.
- Externalized CSS improves caching (fingerprinted `/_astro/*.css` files).
- Security can review the exact hashes and their source code before each release.

### Negative
- Build process adds a step to compute and inject hashes.
- Any change to island hydration output (Astro upgrade, component change) changes hashes — the `_headers` must be regenerated and reviewed.
- Route-scoped exceptions require careful `_headers` glob matching (e.g., `/_design/*` vs `/app/*`).

## Verification

Before human approval:
1. Run `pnpm build` and inspect `dist/_headers` for the appended hash entries.
2. Deploy to a Cloudflare preview and verify CSP enforcement via browser dev tools on:
   - `/` (home)
   - `/guides/`, `/about/`, `/faq/`, `/privacy/`, `/features/`, `/how-it-works/`
   - `/_design/`
   - Future: `/app/`, `/app/*`
3. Confirm no CSP violations in console for any page.
4. Security reviews the generated hashes against source.

## Alternatives considered

| Alternative | Rejected because |
|-------------|------------------|
| Add `'unsafe-inline'` to `script-src`/`style-src` | Violates hard constraint: do not loosen CSP to make build pass. |
| Use CSP nonces | Requires HTML rewriting at edge; Cloudflare Workers Static Assets does not support this. |
| Externalize all island hydration scripts | Not feasible without forking Astro's island renderer; hashes are the pragmatic minimal exception. |
| Move all styles to global stylesheet manually | High maintenance burden; `build.inlineStylesheets: 'never'` handles this automatically. |

## References

- [Cloudflare Workers Static Assets headers](https://developers.cloudflare.com/workers/static-assets/headers/)
- [Astro CSP configuration](https://docs.astro.build/en/guides/csp/)
- [CSP `script-src` hash-source](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/script-src#hash-source)
- `public/_headers` (current policy)
- `docs/SECURITY.md` §Response headers
- `docs/questions/003-security-build-csp.md`