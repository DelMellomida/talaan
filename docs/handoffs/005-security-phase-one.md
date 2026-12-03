# Handoff 005 — Security — Phase 1 response policy and ADR review

**Branch:** agent/security

**Implementation commit:** 5372497

**Date:** 2026-11-29

## What was done

- Reviewed ADR 005 first. Documented the protection boundary, user wording, and open gates for the optional vault and required encrypted backups.
- Drafted the Workers Static Assets response headers, threat model, and isolated security tests.
- Audited the inherited runtime lockfile and requested Architect-owned remediation.

## Files added/changed

- `public/_headers`
- `docs/SECURITY.md`
- `tests/security/headers.test.ts`, `tests/security/vitest.config.ts`
- `docs/questions/003-security-build-csp.md`, `docs/questions/004-security-runtime-audit.md`

## How to verify

- `pnpm lint`, `pnpm typecheck` and `pnpm test` passed on the Security worktree. Typecheck had one inherited scaffold hint and no errors. Four baseline unit tests passed.
- `pnpm exec vitest run --config tests/security/vitest.config.ts` passed two tests.
- `pnpm build` passed in the empty static scaffold. Binary comparison of `public/_headers` and `dist/_headers` showed no differences.
- `pnpm audit --prod` failed with 12 advisories. See the audit request for remediation and release disposition.

## Public interfaces other agents can rely on

- The header policy permits same-origin external resources. Executable inline code, inline styles, cross-origin resources, form submissions, and embedding are denied.
- The production build should reserve `/_astro/` for fingerprinted assets. Other static responses revalidate.

## Decisions made (and why)

- Use the strict policy as the baseline and evaluate exact scoped build hashes only if the production HTML requires them.
- ADR 005 can proceed behind a feature flag after the core app works. Security sign-off depends on implementation, user-facing wording, and evidence from the end-of-Phase-2 gates.

## Known gaps, TODOs, risks

- Verify actual headers and hydration on a Cloudflare preview after public routes and the app island exist. The Security branch alone builds zero pages.
- Review Data Layer's exact encrypted table/field inventory, pre-unlock lock flag and idle timeout, durable multi-tab coordination, and encrypted backup implementation. Verify the passphrase minimum and PBKDF2 floor. Storage inspection requires working App UI.
- Recheck the integrated dependency audit and licensing before release. Resolve or explicitly disposition critical/high findings.

## `[NEEDS HUMAN]` items introduced

- None. The low-end phone benchmark is already in the Orchestrator's register.

## Requests to other roles

- Data Layer: supply the storage inventory, tab coordination design, and backup implementation evidence.
- QA: include the Security tests in the standard test gate and verify real browser workflows once the app lands.
- Architect and App UI: coordinate any production CSP build integration through question 003. Architect owns the dependency remediation requested in question 004.
