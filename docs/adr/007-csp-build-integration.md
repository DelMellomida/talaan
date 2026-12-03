# ADR 007 — Astro hydration under the Cloudflare Pages CSP

**Status** — Approved with conditions for implementation and verification on 2026-11-30. Security sign-off is pending.

This supplements [ADR 006](006-csp-build-integration.md). Its exact-path policy, provider verification, and release conditions apply.

Astro 7.4.13 with `@astrojs/preact` 6.1.6 externalizes project CSS when `build.inlineStylesheets` is `"never"`. Astro's shipped runtime still inserts an inline custom-element registration, a client directive, and the island display style. Its stylesheet option covers project CSS, and its CSP setting emits HTML metadata. The Pages response header must independently allow the required bytes. [Astro configuration reference](https://docs.astro.build/en/reference/configuration-reference/)

The build checks each emitted HTML file against reviewed SHA-256 digests and occurrence counts. The ten tracker routes use the shared Astro island runtime, island display style, and `client:only` directive. The developer design route uses the same island runtime and style with `client:load`. The build manifest records the locked runtime version, upstream paths, alias dispositions, and hashes for each exact emitted file. Parse5 is a pinned build dependency so the check follows HTML parsing rules.

Each affected terminal URL receives an indented detach-and-replace rule in `dist/_headers`. Paths outside those rules keep the baseline from `public/_headers`. The build rejects unknown inline code, inline attributes, malformed JSON-LD, unexpected policy changes, and Pages rule or line overflow. Do not update hashes after an Astro change until Security reviews the new bytes. [Cloudflare Pages header rules](https://developers.cloudflare.com/pages/configuration/headers/)

- Run `pnpm build` and `pnpm test:csp:scan` for a deployable artifact. The design page and its CSP exception are excluded.
- Run `pnpm build:preview` and `pnpm test:csp:scan --design-preview` for an explicitly opted-in developer artifact.
- The active artifact's manifest is stored at `.astro/csp-manifest.json`. Run `pnpm preview:csp` against each matching artifact for browser enforcement and alias checks. Cloudflare Pages checks must independently confirm the effective response policy, aliases, and interactive hydration before Security signs off. [Cloudflare Pages serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)
