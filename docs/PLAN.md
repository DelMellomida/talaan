# PLAN — phases, dependencies, merge order

Legend: ▶ can run in parallel with others in the same phase. Each task ends with a handoff note.

## Phase 0 — Foundation (sequential, Architect only)
- A0.1 Scaffold Astro + UI island framework + TypeScript + pnpm; lint, format, typecheck, Vitest, Playwright configs; CI workflow skeleton.
- A0.2 ADRs: UI framework choice, Cloudflare hosting target (verify current docs), money representation, app-lock approach (proposal only), charting approach.
- A0.3 `src/contracts/**`: domain types (Account, Transaction, Loan, Budget, Goal, Settings), the pure-function signatures Core Logic must implement, the repository interfaces Data Layer must implement, the backup file schema (versioned).
- A0.4 `src/config/site.ts` (name, URL placeholder, nav).
- Gate: `pnpm build && pnpm lint && pnpm typecheck && pnpm test` green on an empty-but-wired project. Orchestrator merges.

## Phase 1 — Parallel foundations ▶
- Core Logic: balances, loans, budget, monthly summary, month-end net worth, savings goals, utilization. Pure functions, Vitest, worked examples taken from SPEC §3. ▶
- Data Layer: Dexie schema + repositories, settings store, demo data + one-click clear, JSON/CSV/XLSX export+import, encrypted backup, CSV mapping logic, Excel-tracker importer. ▶
- Design System: tokens (colour, type scale, spacing rhythm, radii, dark mode), self-hosted Plex font, Lucide wrapper, base components (Button, Field, Select, Table, Dialog, Toast, EmptyState, Skeleton, Chart shell), docs/DESIGN.md with contrast table. ▶
- Site & SEO: layouts, head/SEO component, JSON-LD helpers, sitemap/robots/llms.txt/RSS, 404, page shells with `[NEEDS HUMAN]` slots, hand-made empty-slot component usage. ▶
- Security: draft `_headers` + CSP, threat model in docs/SECURITY.md, review ADR for app lock and encryption. ▶
- QA: Playwright + axe + Lighthouse harness, third-party-request test, test data fixtures plan. ▶
- Gate: each branch green on its own checks. Merge order: Core Logic → Data Layer → Design System → Site & SEO → Security → QA.

## Phase 2 — Assembly ▶
- App UI: Dashboard, Transactions (keyboard-first), Accounts, Loans, Budget, Monthly, Net Worth, Goals, Settings, Backup/Import screens; empty/loading/error states; wires contracts → real Core Logic + Data Layer. ▶
- Content & Docs: homepage copy, Features, How it works, FAQ, About, Privacy copy, 4–6 guides (accurate, original), README, PRIVACY.md, CHANGELOG, Search Console steps. ▶
- QA: write e2e specs for every SPEC §9 flow against the real UI as screens land. ▶
- Gate: app usable end-to-end with demo data; all unit + e2e green.

## Phase 3 — Hardening (Orchestrator-led)
- Security review of the integrated build (CSP in practice, no third-party requests, encryption review, input validation, dependency audit).
- Accessibility pass (axe + manual keyboard + screen-reader checks list).
- Lighthouse ≥95 on public pages; structured-data validation.
- Design "sameness audit" by Design System agent; present findings to the human for decisions.
- Bug-fix rounds routed to the owning agent by the Orchestrator.

## Phase 4 — Release
- Fill all `[NEEDS HUMAN]` items (hand-made asset, voice, tagline, domain, Search Console token).
- Final QA run, README walk-through on a clean clone, tag v1.0.0, Cloudflare deploy checklist.

## v2 backlog (do not build now)
PWA/offline install, bill reminders.
