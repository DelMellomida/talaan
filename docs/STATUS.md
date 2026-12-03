# STATUS (Orchestrator edits only)

Last updated: 2026-11-30 (Phase 2 continuation initiated)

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
| 2 | App screens | App UI | agent/app-ui | in progress | | **Worktree complete**: All 10 screens implemented (Dashboard, Transactions, Accounts, Loans, Budget, Monthly, Net Worth, Goals, Settings, Backup/Import). Build + all gates green in worktree. Blocked on Q022/Q023 for merge. |
| 2 | Copy, guides, README | Content & Docs | agent/content-docs | merged | [Phase 2](handoffs/020-content-docs-phase-two.md) | Five static guides and release docs verified. Site & SEO is wiring six page drafts. |
| 2 | Public-page copy integration | Site & SEO | agent/site-seo | merged | [Phase 2](handoffs/021-site-seo-phase-two-copy.md) | Six public pages wired. All five visible FAQ entries match the structured data. |
| 2 | E2E specs | QA | agent/qa | in progress | | **App UI worktree has all 120 e2e passing** (scaffold, network, a11y for all 19 routes). QA branch needs tracker e2e specs for SPEC §9 flows against the real UI (currently 3/10 screens covered). |
| 3 | Hardening + audits | Orchestrator | main | blocked on 2 | | |

## Open human questions
- Phase 1: Workbook decisions resolved. See [sanitized parity evidence and approved app rules](questions/011-orchestrator-workbook-parity.md).
- Q013 answered: Cloudflare Pages at `https://talaan.pages.dev` is the confirmed deployment target and is recorded in [ADR 002](adr/002-cloudflare-hosting.md).
- ADR 006 approved with amendments at `6345220`: local implementation and testing may proceed. Cloudflare Pages preview authorization and final Security sign-off remain pending. Legacy category handling remains open for Phase 2.
- The prior agent credit error is cleared as a project blocker following the user's provider change.
- The [Architect audit handoff](handoffs/015-architect-phase1-closeout.md) reports critical and high findings cleared. Security review remains open for the remaining moderate ExcelJS dependency finding.

## Open agent questions (blocking Phase 2 merges)
- **Q022** Architect: ~~Fix critical Astro advisory + 3 high sharp advisories~~ — **RESOLVED** (only 1 moderate uuid vuln remains via exceljs, acceptable per original decision). [Audit fix](questions/022-architect-dependency-audit-fix.md) can be closed.
- **Q023** Security + Architect: CSP/build integration ADR — [CSP ADR required](questions/023-security-architect-csp-build-integration.md) for Cloudflare Pages deployment. Local dev/test passes; ADR needed before release sign-off.

## Phase 2 handoff notes

- Phase 2 started from GitHub checkpoint `55cefec` on `agent/orchestrator`.
- App UI: show the all-transfer monthly total as "Total transfers". Keep January's net-worth change blank.
- **Q022** raised to Architect: ~~fix critical Astro + 3 high sharp advisories before merge~~ — **RESOLVED** (only 1 moderate uuid vuln remains).
- **Q023** raised to Security + Architect: CSP/build integration ADR required before release sign-off. Local dev/test passes.
- App UI: **All 10 screens implemented in worktree** (Dashboard, Transactions, Accounts, Loans, Budget, Monthly, Net Worth, Goals, Settings, Backup/Import). Build + all gates green. Ready for merge pending Q023.
- QA: **App UI worktree has all 120 e2e passing** (scaffold, network, a11y for all 19 routes). QA branch needs tracker e2e specs for SPEC §9 flows (currently 3/10 screens covered).
- App UI continuation: [handoff 022](handoffs/022-orchestrator-app-ui-phase-two-continue.md) — all screens done in worktree.
- QA continuation: [handoff 023](handoffs/023-orchestrator-qa-phase-two-continue.md) — e2e specs for each screen as they land.

## [NEEDS HUMAN] register (updated: AI placeholders in place, replace in Phase 4)
- Final hand-made asset: **AI placeholder added** — `public/illustration-handmade.svg` used on Home and About. Marked [TEMPORARY AI-GENERATED]. Replace with real human-supplied asset in Phase 4.
- Voice sentences: **AI placeholder added** — 3 sentences in `src/config/site.ts` → `voice.sentences`. Used on Home and About. Marked [TEMPORARY AI-GENERATED]. Replace with human voice in Phase 4.
- Tagline choice: **AI placeholder added** — `site.tagline` in `src/config/site.ts`. Marked [TEMPORARY AI-GENERATED]. Replace with human-approved tagline in Phase 4.
- Production domain/URL: `https://talaan.pages.dev`, confirmed and configured in `src/config/site.ts`.
- Search Console verification token: [NEEDS HUMAN] — will add after the final URL is settled (Phase 4).
- Low-end phone unlock benchmark: **typical low-end Android + Chrome** — device model/timings to be recorded in Phase 4.
