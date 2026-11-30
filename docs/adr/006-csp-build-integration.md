# ADR 006 — Strict CSP for Astro static output on Cloudflare Pages

**Status:** Approved for local implementation and testing

**Date:** 2026-11-30

## Decision

Keep the full CSP in `public/_headers` as the baseline for Cloudflare Pages, the approved production target in [ADR 002](002-cloudflare-hosting.md). It allows same-origin external scripts and styles and blocks inline event handlers, inline style attributes, and third-party resources. The build may emit exact, response-scoped SHA-256 exceptions for reviewed framework output that cannot be externalized using the supported Astro version.

### Prefer supported Astro behavior

- Configure `build.inlineStylesheets: "never"` for authored component styles. Serve authored executable JavaScript and CSS as fingerprinted same-origin assets. Verify the output rather than assuming all scripts are external.
- Keep structured data in valid, non-executable `<script type="application/ld+json">` elements. Require parsed JSON and HTML-safe serialization that prevents element termination, including escaping literal `<` in serialized data. Restrict JSON-LD to approved page templates. It needs no executable script hash.
- Inspect the locked Astro and integration versions for their supported handling of hydration scripts and framework styles. Prefer supported externalization. If required framework hydration code or a framework style element remains inline, document its source and review its bytes. Astro's built-in CSP tooling can help inspect framework output, but its generated metadata cannot widen an enforcing HTTP policy or approve a hash. The Pages response header remains authoritative.
- Preserve the baseline prohibitions on inline attributes. Do not add `unsafe-inline`, `unsafe-hashes`, nonces, or wider source lists.

### Verify output against a reviewed allowlist

Maintain a reviewed allowlist keyed by exact emitted HTML file, applicable route, script or style element type, and pinned Astro and integration versions. Each entry identifies the upstream source, expected occurrence count, and approved SHA-256 digest of the exact browser-visible element text. Keep source evidence for each entry. Generated HTML is input to validation. It is never an authority for adding exceptions.

Parse every emitted HTML file and compare the executable inline scripts and style elements to the allowlist. Fail the build on parse errors, missing output, missing or excess occurrences, changed content, any unexpected inline content, inline handlers or style attributes, unknown executable types, or a version mismatch. Classify and validate approved inert JSON-LD separately. Use a parser that preserves script and style text as the browser sees it for CSP purposes, and verify hash behavior on an actual browser. Changes require Security review of the source and allowlist before updating it.

Produce a deterministic manifest of validated HTML files, terminal paths, approved script and style digests, and their sources. Sort entries and deduplicate within each response only. A route receives only the hashes required for the HTML it serves. Unaffected responses inherit the baseline.

### Emit one complete policy per affected response

Cloudflare Pages comma-joins header values where matching rules attach the same header. Appending a second CSP value would leave the original policy enforced, so it would still block the inline code. Append exact-path overrides after the existing `/*` baseline. In each affected rule, put `! Content-Security-Policy` first and then emit one complete policy cloned from the baseline with only that response's approved hashes added to `script-src` and `style-src`. Retain all other directives and headers. Keep the rule in the generated `dist/_headers` and the baseline in `public/_headers`.

Validate the baseline, generated path rules, and the completed `dist/_headers`. Reject duplicate or overlapping CSP overrides, duplicate CSP directives, and unexpected wildcard exceptions. Count all header rules in the completed file against Pages' 100-rule limit and validate each line against its 2,000-character limit. Fail the build rather than omit controls or combine policies on overflow. Validate the effective response value on Pages preview before accepting the generator.

### Route and alias policy

Use directory-style Astro HTML and treat the slash-ending path as the canonical terminal URL for directory routes. The routing table below is the intended behavior and needs Pages preview verification. Documented Pages behavior redirects the explicit `index.html` alias. If slashless behavior differs from the intended redirect, use a supported exact redirect or explicitly map an independently verified terminal alias to the same reviewed file and policy. Keep each alias disposition explicit in the reviewed manifest. Retain the top-level `404.html` so unmatched paths do not fall back to home.

The developer design page is preview-only. Fail the production build if its output contains the design page, any of its route or alias exceptions, or any hashes admitted only for that preview. In production, `/_design`, `/_design/`, and `/_design/index.html` must receive the baseline 404 response. If the app independently needs an identical framework hash, its reviewed app allowlist entry must justify it separately.

| Request | Expected outcome and effective CSP |
|---|---|
| `/_design/` in a developer preview build | Terminal HTML. Receives only the reviewed hashes for its exact file, if needed. |
| `/_design`, `/_design/index.html` in a developer preview build | Redirect to `/_design/`. Verify status and `Location`, then fetch the terminal response separately. |
| `/app/` after the app exists | Terminal app HTML. Receives only its own reviewed hashes if needed. Require app noindex independently of preview-wide noindex. |
| `/app`, `/app/index.html` after the app exists | Redirect to `/app/`. Verify status and `Location`, then fetch the terminal response separately. |
| `/app`, `/app/`, `/app/index.html` before the app exists | Missing-route response uses the baseline. Emit no app CSP exceptions before there is approved output. |
| `/`, public pages and guides, `/_astro/` assets | Baseline, unless a later ADR revision explicitly approves a specific HTML file and its exact paths. Navigation aliases must land on a response with the corresponding policy. |
| `/404.html`, missing paths such as `/app/missing` and `/_design/missing`, and similar paths such as `/apps/` and `/_design-other/` | Custom 404 or the applicable neighboring page, with baseline and zero app/design hashes. Check any redirects separately. |

Test all registered paths without automatically following redirects. Check status and destination for redirects. Verify the terminal HTML and its complete CSP independently, and confirm that only the intended file and exact path receive the approved hashes. Check affected URLs with representative query strings. Document provider behavior any time an alias changes.

## Approval and verification order

1. Security & Privacy reviewed the proposal. The human approved local implementation and testing subject to the requirements in this ADR.
2. Run the production and preview builds locally. Verify production exclusion, allowlist failure cases, manifest reproducibility, rule-limit and overlap validation, and browser behavior using an enforcing static-host harness that applies the generated headers. Interact with a real hydrated control and assert its state change. In a disposable synthetic test, demonstrate that the enforcing header blocks an unapproved inline script and that its marker does not execute. Keep that test payload out of deployable artifacts. A generic Astro preview does not model Pages replacement semantics.
3. Request separate authorization for an actual Cloudflare Pages preview. On the authorized preview, verify one full authoritative effective CSP response header with the unchanged baseline directives and only the expected route hashes. Verify non-CSP headers remain unchanged by the override, with their expected values for each affected response. Exercise each exact path and alias, public and neighboring pages, fingerprinted assets and 404s. Interact with a real hydrated control and demonstrate the blocked unapproved inline script in a disposable synthetic test. Verify expected browser behavior and no unexpected CSP violations. Use synthetic data only.
4. Production release requires final Security & Privacy sign-off on the allowlist, manifest, local proof, production exclusion, and actual preview response evidence.

## References

- [Cloudflare Pages custom headers and replacement syntax](https://developers.cloudflare.com/pages/configuration/headers/)
- [Cloudflare Pages route matching and 404 behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- [Cloudflare Pages redirects](https://developers.cloudflare.com/pages/configuration/redirects/)
- [Cloudflare Pages preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/)
- [Astro inline stylesheet settings](https://docs.astro.build/en/reference/configuration-reference/#buildinlinestylesheets)
- [Astro CSP configuration](https://docs.astro.build/en/reference/configuration-reference/#securitycsp)
- [CSP Level 3](https://www.w3.org/TR/CSP3/)
- `public/_headers`, `docs/SECURITY.md`, and `docs/questions/003-security-build-csp.md`
