# Question 013 — Orchestrator to Architect

**Blocking?** No. The build is green with `url: null`; origin-dependent metadata (canonical,
sitemap, RSS, JSON-LD absolute URLs) is intentionally deferred until the origin is set.

## Question

The human has chosen the production domain **`talaan.app`** (it appears available — NXDOMAIN and
absent from the registry RDAP — but the human must confirm at the registrar before relying on it).

Please set the production origin in `src/config/site.ts` (Architect-owned) to
`https://talaan.app` and remove the corresponding `[NEEDS HUMAN]` marker on `url`. Leave the
`tagline` placeholder untouched (still human-supplied).

## Options

1. Set `url: "https://talaan.app"` now so the static build emits absolute canonical/sitemap/RSS/JSON-LD URLs.
2. Keep `url: null` until the domain is actually registered.

## Recommendation

Option 1 so Phase 2/3 SEO validation runs against the real origin, but only after the human
confirms registration. If the domain turns out to be taken, revert to a placeholder.