# STATUS (Orchestrator edits only)

Last updated: 2026-11-29

| Phase | Task | Owner | Branch | State | Handoff | Notes |
|---|---|---|---|---|---|---|
| 0 | Scaffold + ADRs + contracts | Architect | agent/architect | complete | [Phase 0](handoffs/004-architect-phase-zero.md) | Merged locally at `c12564a` after ADR approval and successful build, lint, typecheck, and unit tests. |
| 1 | Domain logic + unit tests | Core Logic | agent/core-logic | awaiting spreadsheet rules | | Verified checkpoint at `c594502`. Four calculations and coverage verification remain. |
| 1 | Dexie, backup, import/export | Data Layer | agent/data-layer | awaiting dependencies | | Checkpoint `f0215b3`. Full typecheck and integration tests pending. Security review of backup parameters and tab coordination pending. |
| 1 | Tokens, fonts, base components | Design System | agent/design-system | in progress | | |
| 1 | Layouts, SEO, JSON-LD, shells | Site & SEO | agent/site-seo | in progress | | |
| 1 | Headers, CSP, threat model | Security | agent/security | awaiting merge | | ADR 005 reviewed first. Branch ready at `a337428`. Release decision at end of Phase 2. |
| 1 | Test harness | QA | agent/qa | in progress | | |
| 2 | App screens | App UI | agent/app-ui | blocked on 1 | | |
| 2 | Copy, guides, README | Content & Docs | agent/content-docs | blocked on 1 | | |
| 2 | E2E specs | QA | agent/qa | blocked on 1 | | |
| 3 | Hardening + audits | Orchestrator | main | blocked on 2 | | |

## Open human questions
- Phase 1: Batched request sent for a [synthetic legacy workbook or sanitized formulas and examples](questions/001-architect-spreadsheet-parity.md) to verify spreadsheet parity and the importer.

## [NEEDS HUMAN] register
- Hand-made asset: missing
- Voice sentences: missing
- Tagline choice: missing
- Production domain/URL: missing
- Search Console verification token: missing
- Low-end phone unlock benchmark (device, browser, timings): pending
