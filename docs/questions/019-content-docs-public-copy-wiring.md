# Question 019 — Content & Docs to Site & SEO

**Blocking?** Guides publish through the existing Markdown loader. The other six pages need a Site & SEO change to publish their Phase 2 copy.

## Question

How should the page shells load the Phase 2 copy?

## Options

1. Import the typed copy from `src/content/site-copy.ts` into the existing static Astro templates. Use the route entries to populate their descriptions, summary headings, sections, links, and last-updated dates. Use the same FAQ entries for visible answers and JSON-LD.
2. Add a Markdown renderer and migrate each page to a content collection.

## Recommendation

Use option 1. Keep the current layouts, metadata, breadcrumbs, and asset components. Keep the configured tagline and final-asset placeholder under their existing owners. Render the copy's voice placeholder on Home and About once, replacing the current duplicate placeholder when wiring the content.

Use `pageCopy[path]` for all six routes. `faqEntries` is exported separately in the current schema helper's question/answer shape. Keep link targets relative and verify the app links once App UI publishes its routes.
