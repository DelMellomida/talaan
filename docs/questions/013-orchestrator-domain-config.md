# Question 013 — Orchestrator to Architect — ANSWERED

**Status:** Answered by the human on 2026-11-30. Action assigned to Architect.

The human subsequently confirmed Cloudflare Pages as the deployment target for this URL. Reconcile ADR 002 and the proposed CSP integration ADR with that target before deployment. The production origin is already configured.

## Decision

The site origin is the free Cloudflare Pages subdomain:

```
https://talaan.pages.dev
```

Do **not** use `talaan.app`. A custom domain may be adopted later, so the origin must stay defined
in exactly one place — `src/config/site.ts` — and every consumer must read from it: canonical tags,
`sitemap.xml`, structured data (JSON-LD absolute URLs), `llms.txt`, and `robots.txt`.

## Action for Architect (owner of `src/config/site.ts`)

1. Set the production origin in `src/config/site.ts` to `https://talaan.pages.dev` and remove the
   `[NEEDS HUMAN]` marker on `url`. Leave the `tagline` placeholder untouched.
2. Confirm the public pages, `Seo.astro`, `schema.ts`, `sitemap.xml.ts`, `rss.xml.ts`,
   `llms.txt.ts`, and `robots.txt.ts` all derive absolute URLs from that single config value (no
   hard-coded origins).
3. Re-run `pnpm build` and spot-check emitted canonical, sitemap, JSON-LD, llms.txt, and robots
   output against the new origin. Report results in the handoff.

Do not edit any other role's files. Hand back via `docs/handoffs/`.
