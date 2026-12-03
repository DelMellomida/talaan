# Handoff 020 — Content & Docs — Phase 2

**Branch:** `agent/content-docs`

**Content and documentation commits:** `6f35c74`, `9aee70a`

**Date:** 2026-11-30

## What was done

- Wrote answer-first, English copy for Home, Features, How it works, FAQ, About, and Privacy. The privacy copy distinguishes local financial records, downloaded backups, and ordinary requests for website files.
- Published five Markdown guides through the existing loader. Each has a question-style title, short opening answer, worked PHP example using fabricated records, an app link, and a last-updated date.
- Documented local setup, commands, backups and restores, customization, Cloudflare Pages, Search Console verification, the data lifecycle, and the v2 shortlist.

## Files added or changed

- `src/content/site-copy.ts`
- `src/content/guides/{build-a-monthly-budget,move-from-excel,track-a-credit-card,track-a-loan,understand-net-worth}.md`
- `README.md`, `PRIVACY.md`, `CHANGELOG.md`
- [Question 019: public copy wiring](../questions/019-content-docs-public-copy-wiring.md)

## How to verify

- `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` passed on Node 24. Typecheck reported zero diagnostics. Vitest passed all 49 tests across nine files. Astro generated 14 HTML pages.
- Checked all five generated guides. Each had one H1, a visible last-updated date, a peso example, an app link, Article structured data, and no remote script, stylesheet, or image. Each guide appeared in the guide index, sitemap, and RSS.
- Checked Cloudflare Pages [Astro build settings](https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/), [build tool overrides](https://developers.cloudflare.com/pages/configuration/build-image/), and [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), plus Google's [Search Console verification instructions](https://support.google.com/webmasters/answer/9008080?hl=en).

## Public interfaces other agents can rely on

- `pageCopy[path]` in `src/content/site-copy.ts` covers `/`, `/features`, `/how-it-works`, `/faq`, `/about`, and `/privacy`. Each entry supplies `summaryHeading`, `description`, ISO `lastUpdated`, `sections` with `heading` and `paragraphs`, `links` with `href` and `label`, and optional `voicePlaceholder`.
- `faqEntries` is the shared readonly array of `{ question, answer }` content for visible FAQ entries and `faqSchema()`.
- The five guide slugs match their Markdown filenames. Astro's existing loader picks them up without additional page wiring.

## Decisions made

- Preserve the approved “Total transfers” wording, blank January change, and Account Notes skip warning. Describe matching missing categories in Settings, the current workbook-import behavior.
- Describe the optional app lock as pending its release review. Encrypted backups protect the exported file.
- Use project examples for the loan and credit-card guides without asserting lender terms or rules.

## Known gaps, TODOs, risks

- Site & SEO owns integrating the six page drafts into their Astro templates. They are typed and committed but not rendered by the current shells. Guides already render.
- QA should verify app links, screen terminology, copy accuracy, FAQ schema parity, and release privacy claims on the integrated build. App routes are absent from this standalone branch.
- CSP verification, Cloudflare preview authorization, final Security sign-off, and Search Console verification remain separate release steps.

## `[NEEDS HUMAN]` items

- Home and About voice text in `src/content/site-copy.ts:32` and `:123`. Replace both current shell placeholders when wiring the copy.
- Final tagline in `src/config/site.ts:4` and its display placeholder in `src/pages/index.astro:14`. Plain options for the human to pick include “Track your money in your browser” and “See what you have, owe, and spend.”
- Final hand-made asset in `src/components/site/SiteHandmadeSlot.astro:5`. The temporary illustration continues to occupy the slot until replacement.
- Search Console verification token in `README.md:75` if using the HTML-tag method. The approved deployment origin is already configured.

## Requests to other roles

- Site & SEO: wire the public copy and FAQ data as described in Question 019. Keep Home and About asset components and the configured tagline behavior. Validate all visible copy against the body and structured data.
- App UI and QA: compare the guide wording against the shipped screen labels and flows, especially Backup & Import, original Excel import, and Settings.
- Security: verify the privacy statements against the deployable build, including data deletion, third-party requests, storage, and encrypted backup behavior.
