# Handoff 002 — Architect — ADRs (A0.2)

**Branch:** agent/architect

**Commit:** 089c18a

**Date:** 2026-11-29

## What was done

- Drafted five ADRs under `docs/adr/` for the framework, hosting, money representation, charts, and optional app lock.
- Checked Cloudflare's official guidance for assets-only deployment, current pricing, and `_headers`.

## How to verify

- Review the five ADRs and their linked upstream references. `git diff --cached --check` passed before commit.
- The prior A0.1 checks passed. This task changed documentation only.

## Public interfaces other agents can rely on

- The ADRs document design directions under review. App lock is a proposal.

## Decisions made

- Proposed Preact, Workers Static Assets, integer minor units, local SVG with tables, and opt-in IndexedDB encryption.

## Known gaps, TODOs, risks

- The app lock requires Security & Privacy review and independent implementation approval.
- Live deployment, routing, and headers are release verification work.

## `[NEEDS HUMAN]` items introduced

- Pending review of all five ADRs. Production domain remains a pre-existing placeholder.

## Requests to other roles

- Orchestrator should present all five ADRs for approval before merging Phase 0.
