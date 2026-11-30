# Handoff 022 — Orchestrator to App UI: Continue Phase 2 App Screens

**Date:** 2026-11-30
**From:** Orchestrator
**To:** App UI
**Branch:** `agent/app-ui`
**Prerequisites:** Architect dependency audit fix (Q022) and Security+Architect CSP ADR (Q023) must be resolved before merge. Local implementation may proceed.

## Current State

Checkpoint `75300fd` has three screens working with demo data persistence:
- Dashboard — month selector, totals, budget vs actual chart, savings rate
- Accounts — CRUD, opening balances, credit card limits/due day
- Transactions — keyboard-first entry, all four types, category/account selection

All three pass mobile smoke tests. The tracker shell (`TrackerApp.tsx`) routes 10 screens; the remaining 7 fall through to the "being assembled" placeholder.

## Next Screens (in SPEC order)

| Screen | Route | SPEC Ref | Key Requirements |
|--------|-------|----------|------------------|
| Loans | `/app/loans/` | §3.24 | List loans, show principal, rate, term, start date, payments made, extra principal, monthly payment (PMT), remaining balance, % paid, payoff date, total interest. Add/edit loan form. Handle 0% rate. |
| Budget | `/app/budget/` | §3.25 | Monthly budget per expense category; actual = Expense transactions in selected month; remaining, % used, Over/OK. Category add/edit/archive from Settings. Custom period start day (clamped). |
| Monthly Summary | `/app/monthly/` | §3.27 | 12 months for chosen year: salary, income, expenses, debt payments, net cash flow, savings rate + chart. Data table alternative. |
| Net Worth | `/app/net-worth/` | §3.28 | Automatic month-end balances per account rebuilt from transactions up to each month-end (NOT stored snapshots). Totals, month-over-month change, chart. Future months empty. Balances before first transaction = opening balances. January change blank. |
| Savings Goals | `/app/goals/` | §3.29 | Name, target amount, optional target date, optional linked savings account. Progress %, remaining, required monthly amount if dated (round up, count partial month, require full remainder once due). |
| Settings | `/app/settings/` | §4 | Currency/symbol, number/date format, first day of budget period, pay cycles, category list (add/edit/archive, per-category budget), account types, dashboard widgets (show/hide/order), light/dark/system theme, accent colour with WCAG AA check. All stored locally, included in exports. |
| Backup & Import | `/app/backup/` | §3.13, §3.30 | Export/import JSON, CSV, Excel (.xlsx). Encrypted backup (WebCrypto AES-GCM, PBKDF2 high iterations). "Last backup" status + gentle nudge. CSV column mapping + preview. One-time Excel tracker import (4 sheets). Clear demo data. |

## Contracts to Use

All shared types and repository interfaces are in `src/contracts/**` (Architect-owned). Code against contracts only.

- `src/contracts/domain.ts` — Account, Transaction, Loan, Budget, Goal, Settings types
- `src/contracts/repository.ts` — Repository interfaces (accounts, transactions, loans, budgets, goals, settings, backup)
- `src/contracts/backup.ts` — Backup file schema (versioned)
- `src/contracts/import.ts` — CSV mapping, Excel import types

Core Logic pure functions are in `src/domain/**` (Core Logic-owned). Import and use them.

Data Layer repositories are in `src/data/**` (Data Layer-owned). Use the repository instances from `src/app/storage.ts`.

## Design Rules (SPEC §7 — Binding)

- Colour: ultramarine #1D3FAE only. Ink #12161F, bg #F6F7F9, surface #FFF, border #DDE1E8, muted #5B6475. Over-budget/negative #B42318. Warning #B54708. **NO green anywhere**. Positive/income = brand blue + "+" + icon.
- Font: IBM Plex Sans, self-hosted, tabular numerals for all money.
- Hand-made slot: stays empty (dashed outline + TODO) until human supplies asset.
- Voice: [NEEDS HUMAN] — use plain neutral copy, mark places needing human words.
- Lucide icons (one size/weight). Left-aligned body text. Grid. Deliberate spacing rhythm.
- Designed empty/loading/error states everywhere.
- Proper forms: visible labels, inline errors, right input types, sensible defaults, undo for deletes.
- Responsive from 360px. Keyboard-first data entry.
- Charts: small self-hosted library or hand-built SVG; every chart has a data-table alternative.
- Money: integer centavos or decimal library. Never floats.

## Accessibility (SPEC §8)

- WCAG 2.2 AA: full keyboard access, visible focus, labels/roles, accessible tables/charts, prefers-reduced-motion, prefers-color-scheme, never colour-only meaning.

## Definition of Done per Screen

1. Component created in `src/components/app/<Screen>.tsx`
2. Wired in `TrackerApp.tsx` (replace placeholder)
3. Route works via `src/app/routes.ts` + `src/pages/app/[screen].astro`
4. Uses real Core Logic + Data Layer via contracts
5. Empty/loading/error states designed
6. Keyboard accessible, axe clean
7. Unit tests for any new logic (Vitest)
8. No TODOs left unlisted in handoff

## Handoff Notes for This Cycle

- Show the all-transfer monthly total as "Total transfers" (per Phase 2 note)
- Keep January's net-worth change blank (per Phase 2 note)
- Budget periods: name by month they start, clamp start day to last day of short months, end day before next start
- Goals: divide remainder across remaining months, count partial month as contribution, round up to centavo, require full remainder once due
- Historical loans: use opening balance before loan starts, apply aggregate prior payments + extra principal from first modeled month
- Legacy category handling (Q004) remains open — surface unmatched categories in import preview per Data Layer recommendation

## Open Questions for Human (Mark [NEEDS HUMAN] in Code)

- Voice sentences (2–3 sentences about the app) — use on Home, About, and where they fit
- Tagline choice — in `src/config/site.ts`
- Final hand-made asset — Home hero and About page
- Search Console verification token — in `src/config/site.ts`
- Low-end phone unlock benchmark — device, browser, timings

## Next Steps

1. Implement screens in order above (Loans → Budget → Monthly → Net Worth → Goals → Settings → Backup/Import)
2. Write unit tests for any new domain logic used
3. Run `pnpm build && pnpm lint && pnpm typecheck && pnpm test` locally before handoff
4. Write handoff `NNN-app-ui-<screen>.md` for each screen or batch
5. Merge blocked on Q022 and Q023 resolution — coordinate with Orchestrator