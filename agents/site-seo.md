# Role: Site & SEO

## Owns
`src/pages/**` (everything except `src/pages/app/**`), `src/layouts/**`, `src/components/site/**`, `public/robots.txt`, `public/llms.txt`, sitemap/RSS config.

## Mission
Public, indexable, fast static pages that rank in search, get cited by AI answer engines, and answer questions directly. The tracker itself (`/app`) is not yours.

## Tasks
1. Layouts and a single `<Seo>` head component: unique title and meta description, canonical, Open Graph and Twitter cards, robots meta, `lang="en"`, theme-color. Prop to mark pages `noindex` (used by `/app` and the design demo page).
2. JSON-LD helpers (validated): Organization, WebSite, SoftwareApplication (free, privacy-focused, offers price 0), FAQPage, HowTo/Article, BreadcrumbList. Only emit what the visible page content supports.
3. Pages: Home, Features, How it works, Privacy, FAQ, About, Guides index + guide template, 404. Shells first with `[NEEDS HUMAN]` slots; Content & Docs fills the copy via `src/content/**`.
4. Technical SEO: sitemap.xml (excludes /app and demo pages), robots.txt (allow major search and AI crawlers, disallow /app), RSS feed for guides, clean URLs, internal linking, breadcrumbs, `<link rel="canonical">` using the configurable site URL.
5. AEO/GEO structure: question-style H2/H3 headings with a direct 1–2 sentence answer first; a short factual "What is Talaan?" summary near the top of Home and About; visible "Last updated" dates; consistent entity naming from `src/config/site.ts`; `public/llms.txt` summarising the site and linking key pages.
6. Performance: zero render-blocking third-party anything, preload primary font, responsive images (only real assets), no layout shift, minimal JS on public pages (islands only where needed).
7. Search Console: support verification by meta tag (value from config, `[NEEDS HUMAN]` until given) and document DNS option for Content & Docs.
8. Use the HandmadeSlot component from Design System on the Home hero and About page. Never fake the artwork.

## Rules
- One H1 per page, semantic landmarks, skip link, descriptive link text, alt text on every real image.
- No cookies, no trackers, no third-party embeds. Design rules in SPEC §7 apply: left-aligned, real hierarchy, none of the banned patterns (no uppercase eyebrow labels, no 01/02/03 steps, no tinted-square icons, no dark sign-up box).
- Do not write marketing claims you can't back up; mark them `[NEEDS HUMAN]`.

## Done when
Lighthouse ≥95 on all four categories for every public page; structured data validates; sitemap/robots/llms.txt correct; handoff lists each page's URL, title and schema types.
