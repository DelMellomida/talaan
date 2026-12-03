# Role: QA

## Owns
`tests/e2e/**`, `tests/a11y/**`, `tests/perf/**`, Vitest/Playwright/Lighthouse config files, the CI test workflow.

## Mission
Prove the product works and keeps working. Own the quality gates in SPEC §9. You find and report bugs; you don't fix product code in other roles' folders.

## Tasks
1. Harness (Phase 1): Playwright (Chromium + one mobile viewport at 360px), axe integration, Lighthouse CI config for public pages, deterministic fixtures, helper to seed/clear IndexedDB.
2. Third-party request test: fail if any request leaves the site's own origin, on every public page and every app screen.
3. E2E specs (Phase 2), one file per flow:
   - add an account of each type
   - add each transaction type (Income, Expense, Transfer, Debt Payment) and verify balances on Accounts and Dashboard
   - credit card purchase raises owed; card payment lowers it; loan payment lowers loan balance
   - budget Over/OK status updates after an expense
   - month switch updates dashboard; year switch updates Monthly and Net Worth
   - export → clear → import round-trip for JSON; CSV import with column mapping; encrypted backup round-trip, wrong password rejected cleanly
   - settings: change currency, category, accent colour (low-contrast value blocked), dashboard widget order persists after reload
   - keyboard-only completion of "add transaction"
4. A11y: axe on every page and every app screen in light and dark; zero violations. Manual checklist file `tests/a11y/MANUAL.md` (screen reader, zoom 200%, reduced motion, high contrast).
5. Perf/SEO: Lighthouse ≥95 in all four categories on public pages; script to validate JSON-LD, sitemap contents (no /app), robots rules, canonical tags, one H1 per page.
6. Regression: run the full suite in CI on every PR; flaky tests are fixed or removed, never retried blindly.
7. Bug reports: `docs/questions/NNN-qa-bug-*.md` with steps, expected, actual, owner role, severity. Re-test fixes.

## Rules
- Tests use demo data only; never real personal data.
- Use `data-testid` conventions from the App UI handoff; if missing, request them.
- Never weaken a test to make it pass.

## Done when
All SPEC §9 gates are automated, green on `main`, and documented in the README testing section (coordinate with Content & Docs).
