# Handoff 008 — Site & SEO — Phase 1 public foundations

**Branch:** `agent/site-seo`

**Commit:** `2717a46` (implementation)

**Date:** 2026-11-30

## What was done

- Added static public page shells, a shared accessible layout and head component, and a custom 404. The Home hero and About page use the Design System asset slot when available, with the same marked empty state in the standalone branch.
- Added visible breadcrumbs, direct answer sections, last-updated dates, and JSON-LD helpers. Authored content and structured data share the same FAQ entries.
- Generate `sitemap.xml`, `rss.xml`, `robots.txt`, and `llms.txt` in the static build from the configured production origin, route metadata, and published guides. Neither `/app` nor `/_design` enters the sitemap.
- Added an isolated `/_design` Preact preview route, marked `noindex`. The other pages contain no executable JavaScript.

## Files added or changed

- `src/layouts/PublicLayout.astro`, `src/components/site/**`, and `src/pages/**` outside `/app`.
- Shared owner requests [006](../questions/006-site-seo-verification-config.md) and [007](../questions/007-site-seo-static-routing.md).

## How to verify

- `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` passed on Node 24. Typecheck reported a pre-existing scaffold test hint, with zero errors or warnings. Vitest passed four existing tests. Build generated nine HTML pages and four crawler/feed files.
- Artifact smoke checks passed for a single H1, English language, skip link, appropriate index policy, and no external script/stylesheet resources on all nine pages. All three FAQ JSON-LD pairs matched the HTML. Both XML files parsed, and crawler files included the expected app restriction and public links.
- Once a production origin exists, validate emitted canonical links and JSON-LD in a production-like build and verify that Cloudflare serves that canonical form directly. Run Lighthouse and axe against the integrated site in hardening.

## Public interfaces other agents can rely on

- `Seo.astro` accepts `title`, `description`, `path`, optional `noindex`, `type`, and `schema`. App UI can use `noindex` for `/app` without using the public layout.
- Content & Docs can publish Markdown guides at `src/content/guides/<lowercase-hyphenated-slug>.md`. Frontmatter requires `title`, `description`, and quoted ISO `lastUpdated`. Start the Markdown body at H2 since the template renders the H1. The index and feed pick up those guides automatically.
- `schema.ts` provides Organization, WebSite, SoftwareApplication, BreadcrumbList, FAQPage, Article, and HowTo builders. Emit HowTo only where the published page renders the same steps.

| URL | Browser title | Schema |
| --- | --- | --- |
| `/` | Talaan | Organization, WebSite, SoftwareApplication |
| `/features` | Features \| Talaan | BreadcrumbList |
| `/how-it-works` | How it works \| Talaan | BreadcrumbList |
| `/privacy` | Privacy \| Talaan | BreadcrumbList |
| `/faq` | Frequently asked questions \| Talaan | BreadcrumbList, FAQPage |
| `/about` | About \| Talaan | BreadcrumbList |
| `/guides` | Guides \| Talaan | BreadcrumbList |
| `/guides/<slug>` | `<guide title>` \| Talaan | BreadcrumbList, Article, once content ships |
| Missing URL | Page not found \| Talaan | Noindex |
| `/_design` | Design preview \| Talaan | Noindex |

## Decisions made

- Omit origin-dependent metadata and links until the approved production origin exists. Before that, the XML files are preview artifacts and the FAQ graph is the only emitted schema.
- Use static endpoints for crawler assets to share the app path, product name, and conditional sitemap location from one configuration.

## Known gaps, TODOs, risks

- The app and guides have Phase 2 owners. Links to `/app`, release SEO validation, populated guide feeds, and final copy need those deliverables.
- The standalone build inlines CSS on nine pages. Strict Cloudflare CSP requires external stylesheets and verification of Astro's inline hydration bootstrap for the noindex demo and eventually `/app`.
- Design System exports and a local font are detected in the integrated build. Confirm the font request and preview hydration against that branch before release. Lighthouse and integrated axe are still pending.

## `[NEEDS HUMAN]` items

- Hand-made asset on Home and About, final tagline on Home, voice sentences on Home and About, production origin, and Search Console token if using HTML-tag verification.

## Requests to other roles

- Architect: add the optional Search Console verification config and coordinate Astro/Cloudflare route and CSS settings with Security per the linked requests.
- App UI: emit `noindex` at `/app`; Security and QA should verify both slash forms on a deployment preview.
- Content & Docs: supply the four to six original guides and final copy using the interface above. Document DNS TXT as the alternative Search Console verification method.
- QA: include the public page inventory and smoke checks in the integrated build. Test the design preview after Design System merges.
