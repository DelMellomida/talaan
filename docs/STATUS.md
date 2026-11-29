# STATUS (Orchestrator edits only)

Last updated: 2026-11-30

| Phase | Task | Owner | Branch | State | Handoff | Notes |
|---|---|---|---|---|---|---|
| 0 | Scaffold + ADRs + contracts | Architect | agent/architect | complete | [Phase 0](handoffs/004-architect-phase-zero.md) | Merged locally at `c12564a` after ADR approval and successful build, lint, typecheck, and unit tests. |
| 1 | Domain logic + unit tests | Core Logic | agent/core-logic | merged | [Phase 1](handoffs/012-core-logic-phase-one.md) | Merged. 26 unit tests green; domain line coverage 100%, branch 99.21% (one uncovered branch in dashboard.ts). |
| 1 | Test tooling dependencies | Architect | agent/architect | merged | — | Merged `064ea66` (a11y/Lighthouse/coverage dev deps) ahead of QA/Data Layer to unblock verification. |
| 1 | Tokens, fonts, base components | Design System | agent/design-system | merged | [Phase 1](handoffs/006-design-system-phase-one.md) | Merged at `4c23fc4`. Build + typecheck green. |
| 1 | Layouts, SEO, JSON-LD, shells | Site & SEO | agent/site-seo | merged | [Phase 1](handoffs/008-site-seo-phase-one.md) | Merged at `6b353b1`. Build emits 9 pages + crawler/feed files. Origin-dependent metadata deferred until domain set. |
| 1 | Headers, CSP, threat model | Security | agent/security | merged (draft) | [Phase 1](handoffs/005-security-phase-one.md) | Merged at `a337428`. Draft baseline; release sign-off deferred to end of Phase 2. Open: Q003 (CSP build integration), Q004 (dependency audit). |
| 1 | Dexie, backup, import/export | Data Layer | agent/data-layer | held — not merged | [checkpoint](handoffs/005-data-layer-phase-one-checkpoint.md) | Handoff says DO NOT MERGE. Needs dependency integration + fake-indexeddb migration/repo tests + synthetic XLSX round-trips. Deps now landed on main; ready for re-verification. |
| 1 | Test harness | QA | agent/qa | held — not merged | [checkpoint](handoffs/005-qa-phase-one-checkpoint.md) | Handoff says DO NOT MERGE. Harness deps now on main; must run full gate from a checkout outside `node_modules`. |
| 2 | App screens | App UI | agent/app-ui | blocked on 1 | | |
| 2 | Copy, guides, README | Content & Docs | agent/content-docs | blocked on 1 | | |
| 2 | E2E specs | QA | agent/qa | blocked on 1 | | |
| 3 | Hardening + audits | Orchestrator | main | blocked on 2 | | |

## Open human questions
- Phase 1: Workbook decisions resolved. See [sanitized parity evidence and approved app rules](questions/011-orchestrator-workbook-parity.md).
- Q013 ANSWERED: origin is `https://talaan.pages.dev` (free Cloudflare subdomain; not talaan.app). Routed to Architect.
- Awaiting human: Q003 (CSP build approach ADR — will present before merge), Q004-data-layer legacy categories, QA Q001/Q002.
- In progress (Architect): Q004 dependency-audit remediation (critical Astro + 3 high sharp).

## Phase 2 handoff notes
- App UI: show the all-transfer monthly total as "Total transfers". Keep January's net-worth change blank.

## [NEEDS HUMAN] register
- Hand-made asset: missing (empty slot component in place by design)
- Voice sentences: missing
- Tagline choice: missing
- Production domain/URL: `https://talaan.pages.dev` (free Cloudflare subdomain). Origin centralised in `src/config/site.ts`; Architect action pending.
- Search Console verification token: [NEEDS HUMAN] — will add after the final URL is settled.
- Low-end phone unlock benchmark (device, browser, timings): pending