# Handoff 026 — Architect — Scoped CSP build artifacts

**Base** — `9a54ddb` on `main` with the Site & SEO production-gating change from `870337b` used for verification. The Architect patch is independent of other dirty worktree edits.

## What was done

- Externalized project CSS and measured Astro 7.4.13, `@astrojs/preact` 6.1.6, and `@astrojs/runtime` 0.1.2. The shipped Astro runtime still emits a client directive, island registration, and a display style inline on each island page.
- Pinned Parse5 as a build dependency for parsing emitted HTML. The build verifies exact file scope, digest, source, and count for each reviewed element. It validates inert JSON-LD on the public templates and rejects inline handler and style attributes.
- Generated exact terminal-route policies in `dist/_headers` and a deterministic companion manifest in `.astro/csp-manifest.json`. Source `public/_headers` stays the baseline. ADR 007 supplements ADR 006.

## Files

- `astro.config.mjs`, `package.json`, `pnpm-lock.yaml`, `scripts/csp-hashes.mjs`, `docs/adr/007-csp-build-integration.md`.

## Verification

- Production emitted 23 HTML files, 10 exact app overrides, and no design HTML or design exception. Developer preview emitted 24 HTML files and one additional exact `/_design/` rule.
- Both artifact checks passed. Regeneration reproduced production `_headers` and manifest bytes. The production check rejected the developer artifact.
- Independently computed SHA-256 for the shipped runtime exports and verified all four digests. Disposable fixtures verified rejection of unexpected inline code, a known style on an unrelated route, missing, altered and repeated approved style content, style and handler attributes, malformed JSON-LD, duplicate route rules, limits, and a mismatched generated header.
- Isolated lint and Astro check passed. All 49 baseline Vitest checks passed with the thread pool. A fresh offline frozen install succeeded with the complete parser and entity dependency records, then built and passed the production artifact scan.

## QA interface

- `pnpm build` and `pnpm test:csp:scan` for the deployable artifact.
- `pnpm build:preview` and `pnpm test:csp:scan --design-preview` for the opted-in developer artifact.
- `pnpm preview:csp` targets QA's separate `playwright.csp.config.ts`. Preview tooling must read the generated header file and apply ordered detachment. The manifest records `file`, `terminal`, `redirects`, and `inline` entries with `tag`, `count`, raw base64 `digest`, and upstream `source`.

## Known gaps

- Actual Pages behavior for aliases and enforcement in a browser still require verification with the completed QA harness. Security sign-off is pending.
- Astro still builds an unreferenced fingerprinted preview island chunk in production. The design page, route exceptions, and its unique script hash are excluded, as required by ADR 006.
- The prior draft scan was archived after Security confirmed that the artifact check supersedes it. The root Vitest run stays independent of `dist/`.
