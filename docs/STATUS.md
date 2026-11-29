# STATUS (Orchestrator edits only)

Last updated: 2026-11-30

| Phase | Task | Owner | Branch | State | Handoff | Notes |
|---|---|---|---|---|---|---|
| 0 | Scaffold + ADRs + contracts | Architect | agent/architect | complete | [Phase 0](handoffs/004-architect-phase-zero.md) | Merged locally at `c12564a` after ADR approval and successful build, lint, typecheck, and unit tests. |
| 1 | Domain logic + unit tests | Core Logic | agent/core-logic | in progress | | Workbook formulas and app rules approved. Implementation and coverage verification remain. |
| 1 | Dexie, backup, import/export | Data Layer | agent/data-layer | awaiting dependencies | | Checkpoint `f0215b3`. Full typecheck and integration tests pending. Security review of backup parameters and tab coordination pending. |
| 1 | Tokens, fonts, base components | Design System | agent/design-system | awaiting merge | | Branch ready at `4c23fc4`. |
| 1 | Layouts, SEO, JSON-LD, shells | Site & SEO | agent/site-seo | awaiting merge | | Branch ready at `6b353b1`. |
| 1 | Headers, CSP, threat model | Security | agent/security | awaiting merge | | ADR 005 reviewed first. Branch ready at `a337428`. Release decision at end of Phase 2. |
| 1 | Test harness | QA | agent/qa | awaiting dependencies | | Checkpoint `fdb11d8`. Full browser checks require verification outside the nested worktree. |
| 2 | App screens | App UI | agent/app-ui | blocked on 1 | | |
| 2 | Copy, guides, README | Content & Docs | agent/content-docs | blocked on 1 | | |
| 2 | E2E specs | QA | agent/qa | blocked on 1 | | |
| 3 | Hardening + audits | Orchestrator | main | blocked on 2 | | |

## Open human questions
- Phase 1: Workbook decisions resolved. See [sanitized parity evidence and approved app rules](questions/011-orchestrator-workbook-parity.md).

## Phase 2 handoff notes

- App UI: show the all-transfer monthly total as “Total transfers”. Keep January's net-worth change blank.

## [NEEDS HUMAN] register
- Hand-made asset: missing
- Voice sentences: missing
- Tagline choice: missing
- Production domain/URL: missing
- Search Console verification token: missing
- Low-end phone unlock benchmark (device, browser, timings): pending
