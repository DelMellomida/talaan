# Handoff 015 — Architect — Phase 1 close-out

**Branch:** agent/architect   **Commit:** (pending)   **Date:** 2026-11-30

## What was done

### A. Q013 — Origin configuration
- Set `src/config/site.ts` `url: "https://talaan.pages.dev"` (removed `[NEEDS HUMAN]` marker; `tagline` unchanged).
- Verified all consumers derive absolute URLs from that single config: `Seo.astro` (canonical, OG/Twitter), `schema.ts` (JSON-LD `@id`/`url`), `sitemap.xml.ts`, `rss.xml.ts`, `llms.txt.ts`, `robots.txt.ts`. No hard-coded origins found.
- `pnpm build` spot-check: `dist/sitemap.xml`, `robots.txt`, `llms.txt`, `index.html` all show `https://talaan.pages.dev`.

### B. Q004 — Dependency audit remediation
- Astro already at `7.4.13` (patched above the 7.4.7 fix threshold); sharp transitive dep resolved.
- `pnpm audit --prod` result: **1 moderate** (uuid < 11.1.1 via `exceljs` > uuid). No critical/high advisories remain.
- Justification for remaining item: uuid is a transitive dep of `exceljs` used only at build time for XLSX generation; the vulnerability requires crafted buffer input during UUID parsing, unreachable in our assets-only static build with fabricated demo data. No fixed version available without upgrading `exceljs` major (breaking). Moderate+low acceptable per human decision.
- Full gate green: `pnpm lint` ✓, `pnpm typecheck` (0 errors, 0 warnings, 1 pre-existing scaffold hint) ✓, `pnpm test` (26/26) ✓, `pnpm build` ✓.

### C. Q003 — CSP/build integration ADR
- Authored ADR 006 (`docs/adr/006-csp-build-integration.md`): proposes externalizing component CSS via `build.inlineStylesheets: 'never'`, keeping non-executable inline JSON-LD, and scoping SHA-256 hash exceptions **only** for Astro island hydration runtime (`/_design/`, later `/app/*`). No `'unsafe-inline'`, no nonces. Strict CSP preserved.
- Status: **Proposed** — awaiting Security review and human approval before implementation.

## Files added/changed (Architect-owned)

- `src/config/site.ts` — origin set
- `docs/adr/006-csp-build-integration.md` — new ADR
- `package.json` / `pnpm-lock.yaml` — no version changes needed (already patched)

## How to verify

```bash
# In the Architect worktree (node_modules/.phase1-worktrees/architect)
pnpm install --frozen-lockfile
pnpm lint               # passes
pnpm typecheck          # 0 errors, 0 warnings, 1 pre-existing hint
pnpm test               # 26 tests pass
pnpm build              # 9 pages + crawler files; dist uses https://talaan.pages.dev
pnpm audit --prod       # 1 moderate (uuid via exceljs, justified above)
```

Built artifact spot-check:
- `dist/sitemap.xml` — all `<loc>` = `https://talaan.pages.dev/...`
- `dist/robots.txt` — `Sitemap: https://talaan.pages.dev/sitemap.xml`
- `dist/llms.txt` — links use `https://talaan.pages.dev/...`
- `dist/index.html` — canonical, og:url, JSON-LD `@id`/`url` all `https://talaan.pages.dev/...`

## Public interfaces other agents can rely on

- `src/config/site.ts` exports `site.url = "https://talaan.pages.dev"` — single source for all absolute URLs.
- ADR 006 documents the CSP/build integration approach for Security review.

## Decisions made (and why)

- Origin is the free Cloudflare Pages subdomain; custom domain may come later — centralized in `site.ts`.
- No dependency upgrades beyond what was already on main; the remaining uuid moderate is acceptable and documented.
- CSP approach: hash-based exceptions only for island hydration; externalize CSS; keep JSON-LD inline. No CSP loosening.

## Known gaps, TODOs, risks

- ADR 006 is **proposed** — not implemented. Security must review and human must approve before the Architect implements the build-time hash injection.
- Once implemented, any Astro/component change to island output changes hashes — `_headers` must be regenerated and re-reviewed.
- Route-scoped `_headers` globs must be precise (`/_design/*`, `/app/*`).

## `[NEEDS HUMAN]` items

- Tagline (unchanged, still null in `site.ts`).
- Search Console token (deferred; will add after final URL settled).
- ADR 006 approval (Security review → human approval → Architect implementation).

## Requests to other roles

- **Security:** review ADR 006, countersign or raise concerns. The approach keeps the strict `public/_headers` policy intact and only adds build-generated hash entries for island hydration.
- **Orchestrator:** present ADR 006 to human for approval after Security review. Do not merge this branch until ADR is approved and (if implementation is done) the full gate re-runs green.
- **Data Layer / QA:** proceed with rebase/gate on main; this branch is ready for merge once ADR is approved (origin and audit are done).