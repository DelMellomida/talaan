# AGENTS.md — Talaan multi-agent project rules

Talaan is a free, local-only, privacy-first personal finance tracker (static site on Cloudflare).
The single source of truth for WHAT to build is `docs/SPEC.md`. Read it fully before doing anything.
The build order and dependencies are in `docs/PLAN.md`. Live progress is in `docs/STATUS.md`.

## Roles
One orchestrator and nine specialist agents. Your role file is in `agents/`. If you were not told your role, ask.

| Role | File | Owns (only edit these paths) |
|---|---|---|
| Orchestrator | agents/orchestrator.md | AGENTS.md, docs/STATUS.md, docs/PLAN.md, merges |
| Architect | agents/architect.md | repo scaffold/config, src/contracts/**, docs/adr/**; Phase 0 only: minimal Playwright setup (installation, config, one trivial smoke test) and CI (install, lint, typecheck, unit tests, build). From Phase 1 onward these test and workflow paths belong to QA. |
| Core Logic | agents/core-logic.md | src/domain/**, tests/unit/domain/** |
| Data Layer | agents/data-layer.md | src/data/**, tests/unit/data/** |
| Design System | agents/design-system.md | src/styles/**, src/components/ui/**, public/fonts/**, docs/DESIGN.md |
| App UI | agents/app-ui.md | src/app/**, src/pages/app/**, src/components/app/** |
| Site & SEO | agents/site-seo.md | src/pages/** (except app/), src/layouts/**, src/components/site/**, public/robots.txt, public/llms.txt |
| Content & Docs | agents/content-docs.md | src/content/**, README.md, PRIVACY.md, CHANGELOG.md, docs/guides/** |
| QA | agents/qa.md | From Phase 1 onward: test harness, tests/e2e/**, tests/a11y/**, tests/perf/**, test configs, CI test workflow |
| Security & Privacy | agents/security-review.md | public/_headers, docs/SECURITY.md, tests/security/** |
| Shared, append-only | — | docs/handoffs/**, docs/questions/** |

In the shared paths, each specialist may only create new files named `NNN-<role>-<topic>.md` using their own role. Only the Orchestrator may edit or close those files.

## Hard rules for every agent
1. **Stay in your lane.** Edit only the paths you own. Need a change elsewhere? Write a request in `docs/questions/` addressed to the owner. Never edit another role's files.
2. **Contracts first.** Shared TypeScript types and interfaces live in `src/contracts/**` (Architect). Code against the contracts, never against another agent's internals. Contract change = request to the Architect via the Orchestrator.
3. **One branch per agent:** `agent/<role>`. Small commits, conventional messages (`feat(domain): ...`). Rebase on `main` before handing off. Never push to `main` directly.
4. **Handoffs, not chat.** When a milestone is done, write `docs/handoffs/NNN-<role>-<topic>.md` using the template. Only the Orchestrator edits `docs/STATUS.md`.
5. **Questions go in files.** Blocked or unsure? Write `docs/questions/NNN-<role>-<topic>.md` with options and your recommendation, then continue with other work. Don't guess on product decisions. Don't stall silently.
6. **The spec is law.** Do not change `docs/SPEC.md`. If it's wrong or ambiguous, raise a question.
7. **Definition of done** for any task: code + tests + lint/type-check pass + handoff note + no TODOs left unlisted.
8. **Privacy is non-negotiable:** no third-party requests, no analytics, no cookies, no financial data in localStorage, no secrets, no real personal data in tests or fixtures (use demo data only).
9. **Money maths:** integer centavos or a decimal library only. Never floats for peso values.
10. **Design rules in SPEC §7 are binding.** No cream/serif/green look, no stock "AI template" patterns, no fake hand-made touches. The hand-made slot stays a marked empty slot until the human supplies the asset.
11. **Don't invent facts.** Marketing/guide content must be accurate and supportable. Mark anything uncertain `[NEEDS HUMAN]`.
12. **Placeholders the human must fill** (never fill them yourself): hand-made asset, voice sentences, final tagline, Search Console verification token, domain/URL. Use `[NEEDS HUMAN]` markers and list them in your handoff.

## Commands (Architect finalises these in package.json)
`pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm typecheck` · `pnpm test` (Vitest) · `pnpm e2e` (Playwright) · `pnpm a11y` · `pnpm lighthouse`
