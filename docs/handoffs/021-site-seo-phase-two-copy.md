# Handoff 021 — Site & SEO — Phase 2 public copy

**Branch:** `agent/site-seo`

**Commit:** `2d95161` (implementation)

**Date:** 2026-11-30

## What was done

- Wired the Content & Docs page-copy map into Home, Features, How it works, FAQ, About, and Privacy. The shared shell renders the authored summaries, body sections, links, and update dates.
- The summary descriptions also drive page metadata and crawler summaries. The visible questions and answers and the FAQ structured data come from one authored list.
- Kept the existing tagline and voice placeholders, Home and About illustrations, route titles, and static rendering.

## Files added or changed

- `src/components/site/{PageShell.astro,PublicCopyPage.astro,schema.ts,site-pages.ts}`
- `src/pages/{index,features,how-it-works,faq,about,privacy}.astro` and `src/pages/llms.txt.ts`

## How to verify

- Frozen install, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` passed on the Content & Docs merge base. Typecheck found only the existing scaffold hint. Vitest passed 49 tests, and the static build generated 14 pages.
- Inspected all six generated pages for authored headings, body copy, matching summary and meta description, and authored dates. Both illustrations remained in the output. All five visible FAQ pairs exactly matched their JSON-LD entries. The linked Excel migration guide exists in the build.

## Public interfaces other agents can rely on

- `PublicCopyPage.astro` accepts a typed public-copy path and optional schema. The existing Home hero and page body slots still accept site components.

## Decisions made

- Kept the site-owned structure and the Content & Docs copy in their respective directories. About uses the same date and description source as the other five pages.

## Known gaps, TODOs, risks

- This branch was checked before the Phase 2 app merge. The integrated gate should recheck tracker navigation once `/app` is available.

## `[NEEDS HUMAN]` items

- Final tagline, Home and About voice sentences, and final hand-made artwork remain in the existing register.

## Requests to other roles

- QA: include the six public routes and tracker navigation in the integrated Phase 2 gate.
