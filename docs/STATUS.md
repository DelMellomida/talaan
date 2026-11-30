# STATUS (Orchestrator edits only)

Last updated: 2026-11-30

| Phase | Task | Owner | Branch | State | Handoff | Notes |
|---|---|---|---|---|---|---|
| 0 | Scaffold + ADRs + contracts | Architect | agent/architect | complete | [Phase 0](handoffs/004-architect-phase-zero.md) | Merged locally at `c12564a` after ADR approval and successful build, lint, typecheck, and unit tests. |
| 1 | Domain logic + unit tests | Core Logic | agent/core-logic | merged | [Phase 1](handoffs/012-core-logic-phase-one.md) | Merged. 26 unit tests green; domain line coverage 100%, branch 99.21% (one uncovered branch in dashboard.ts). |
| 1 | Test tooling dependencies | Architect | agent/architect | merged | — | Merged `064ea66` (a11y/Lighthouse/coverage dev deps) ahead of QA/Data Layer to unblock verification. |
| 1 | Tokens, fonts, base components | Design System | agent/design-system | merged | [Phase 1](handoffs/006-design-system-phase-one.md) | Merged at `4c23fc4`. Build + typecheck green. |
| 1 | Layouts, SEO, JSON-LD, shells | Site & SEO | agent/site-seo | merged | [Phase 1](handoffs/008-site-seo-phase-one.md) | Build emits 9 pages plus crawler/feed files. Origin is configured in `src/config/site.ts`. |
| 1 | Headers, CSP, threat model | Security | agent/security | merged (draft) | [Phase 1](handoffs/005-security-phase-one.md) | Merged at `a337428`. Draft baseline; release sign-off deferred to end of Phase 2. Open: Q003 (CSP build integration), Q004 (dependency audit). |
| 1 | Dexie, backup, import/export | Data Layer | agent/data-layer | merged | [Phase 1](handoffs/016-data-layer-phase-one.md) | Merged at `43a8a3c`, after Design, Site, and Security. QA later recorded a passing integrated build. |
| 1 | Test harness | QA | agent/qa | merged | [Phase 1](handoffs/017-qa-phase-one.md) | Merged at `8770ba5`. Integrated checks passed except Lighthouse SEO on the developer preview. |
| 2 | App screens | App UI | agent/app-ui | in progress | | Checkpoint `75300fd`: onboarding, accounts, keyboard-first transactions, and dashboard passed mobile smoke. Remaining screens underway. |
| 2 | Copy, guides, README | Content & Docs | agent/content-docs | merged | [Phase 2](handoffs/020-content-docs-phase-two.md) | Five static guides and release docs verified. Site & SEO is wiring six page drafts. |
| 2 | Public-page copy integration | Site & SEO | agent/site-seo | merged | [Phase 2](handoffs/021-site-seo-phase-two-copy.md) | Six public pages wired. All five visible FAQ entries match the structured data. |
| 2 | E2E specs | QA | agent/qa | in progress | | Prepare demo fixtures and verify real flows as screens land. |
| 3 | Hardening + audits | Orchestrator | main | blocked on 2 | | |

## Open human questions
- Phase 1: Workbook decisions resolved. See [sanitized parity evidence and approved app rules](questions/011-orchestrator-workbook-parity.md).
- Q013 answered: Cloudflare Pages at `https://talaan.pages.dev` is the confirmed deployment target and is recorded in [ADR 002](adr/002-cloudflare-hosting.md).
- ADR 006 approved with amendments at `6345220`: local implementation and testing may proceed. Cloudflare Pages preview authorization and final Security sign-off remain pending. Legacy category handling remains open for Phase 2.
- The prior agent credit error is cleared as a project blocker following the user's provider change.
- The [Architect audit handoff](handoffs/015-architect-phase1-closeout.md) reports critical and high findings cleared. Security review remains open for the remaining moderate ExcelJS dependency finding.

## Phase 2 handoff notes

- Phase 2 started from GitHub checkpoint `55cefec` on `agent/orchestrator`.
- App UI: show the all-transfer monthly total as "Total transfers". Keep January's net-worth change blank.

## [NEEDS HUMAN] register
- Final hand-made asset: pending. Home and About show a labeled [temporary illustration](handoffs/018-site-seo-temporary-illustration.md).
- Voice sentences: missing
- Tagline choice: missing
- Production domain/URL: `https://talaan.pages.dev`, confirmed and configured in `src/config/site.ts`.
- Search Console verification token: [NEEDS HUMAN] — will add after the final URL is settled.
- Low-end phone unlock benchmark (device, browser, timings): pending
