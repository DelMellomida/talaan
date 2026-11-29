# ARCHITECTURE — Talaan

Talaan is a free, local-only, privacy-first personal finance tracker. This document is the
living map of the repository: how the pieces fit together, who owns what, and where data flows.
It complements `docs/SPEC.md` (what to build) and `docs/PLAN.md` (build order).

> Ownership: this file is new. The human asked for it because the project is open source.
> Until a permanent owner is assigned, the Orchestrator maintains it. Change requests go through
> `docs/questions/`.

## 1. Shape of the system

- **Static site (public):** Astro static output. Pages under `src/pages/**` (except `app/`) render
  to plain HTML with no client JavaScript except the isolated, `noindex` design preview at `/_design`.
- **Tracker app (private):** a client-side Preact island served at `/app`. All data lives in the
  user's browser (IndexedDB via Dexie). No backend, no accounts, no sync, no third-party requests.
- **Hosting:** Cloudflare Workers Static Assets (assets only, no server code). Security headers ship
  via `public/_headers`. See ADRs in `docs/adr/`.

## 2. Layered structure

```
src/
  contracts/     Framework-independent types + pure-function + repository signatures (Architect)
  config/        site.ts — name, origin, nav, app route (Architect)
  domain/        Pure finance calculations, integer-centavo maths (Core Logic)
  data/          Dexie persistence, import/export, encrypted backup (Data Layer)
  styles/        Design tokens, base + component CSS, accent contrast (Design System)
  components/ui/ Shared Preact components + Lucide subset (Design System)
  components/site/ Public page chrome, SEO head, JSON-LD, feeds (Site & SEO)
  components/app/  Tracker screen components (App UI)
  layouts/       PublicLayout.astro (Site & SEO)
  pages/         Public routes + /app shell (Site & SEO / App UI)
  app/           Tracker screens and client wiring (App UI)
  content/       Markdown guides (Content & Docs)
public/          fonts, _headers, robots.txt, llms.txt, static assets
tests/           unit/ (Vitest), e2e/ (Playwright), a11y/ (axe), perf/ (Lighthouse), security/
docs/            SPEC, PLAN, STATUS, DESIGN, SECURITY, adr/, handoffs/, questions/, guides/
```

## 3. Dependency direction

Dependencies point inward; nothing in `domain/` or `data/` imports UI, and UI never reaches into
another agent's internals — it codes against `src/contracts/`.

```
UI (app + site)  ──►  contracts  ◄──  domain  ◄──  data
        │                                 ▲
        └──────────────► data ────────────┘
```

- `contracts/` is the single shared vocabulary. A contract change is an Architect task routed via
  the Orchestrator, then announced to every dependent.
- `domain/` is pure and deterministic (no I/O, no clock, timezone-free calendar dates).
- `data/` implements the repository interfaces and owns all persistence and file formats.

## 4. Data flow (tracker)

1. UI reads/writes through the `TrackerRepository` interface (`data/repository.ts`).
2. Data Layer persists to IndexedDB (Dexie) and enforces versioned, validated records.
3. UI calls pure `domainFunctions` (`domain/index.ts`) for all money maths and derived views.
4. Backups: versioned JSON, per-table CSV, mapped transaction CSV, lazy XLSX, and optional
   AES-256-GCM encrypted backup (PBKDF2-HMAC-SHA-256, 600k iterations floor).
5. Money is integer centavos end-to-end; rounding happens only at the output boundary.

## 5. Build & quality gates

`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm typecheck` · `pnpm test` (Vitest) ·
`pnpm e2e` (Playwright) · `pnpm a11y` (axe) · `pnpm lighthouse`.

Merge gate (per `agents/orchestrator.md`): lint + typecheck + tests green, handoff note present,
author's lane respected, merged in PLAN order.

## 6. Ownership map

See the role table in `AGENTS.md`. In short: Architect (scaffold/config/contracts/ADRs),
Core Logic (`domain/`), Data Layer (`data/`), Design System (`styles/`, `components/ui/`, fonts),
App UI (`app/`, app screens), Site & SEO (public pages/layouts/SEO), Content & Docs
(`content/`, README/PRIVACY/CHANGELOG/guides), QA (test harness + e2e/a11y/perf), Security
(`_headers`, SECURITY.md, security tests). Shared append-only: `docs/handoffs/`, `docs/questions/`.

## 7. Related documents

- `docs/SPEC.md` — product and technical spec (source of truth for WHAT).
- `docs/PLAN.md` — phases, dependencies, merge order.
- `docs/STATUS.md` — live progress (Orchestrator only).
- `docs/DESIGN.md` — design tokens, contrast tables, component usage.
- `docs/SECURITY.md` — threat model and header policy.
- `docs/adr/` — architecture decision records.