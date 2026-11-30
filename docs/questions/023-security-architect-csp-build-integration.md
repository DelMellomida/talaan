# Question 023 �?" Orchestrator to Security + Architect

**Blocking?** Yes — Phase 2 release verification blocked. Local implementation and testing may proceed per ADR 006 amendments, but Cloudflare Pages preview authorization and final Security sign-off remain pending.

## Question

Per the human-approved decision on Q003 (2026-11-30), Security **and** Architect must jointly write a short ADR (under `docs/adr/`, Architect-owned) that proposes the CSP/build-integration approach. Present it to the human for approval **before** any implementation. Hard constraint: **do not loosen the CSP to make the build pass.** The proposal must keep the strict header policy and instead externalize authored scripts/styles and, only if provably required, scope any inline exception to exact build hashes.

## Required ADR content

1. **Problem**: Astro may emit inline scripts/styles that violate the strict Cloudflare `_headers` CSP. A CSP meta tag does not relax a separately enforced response header.
2. **Approach**: Externalize all authored scripts and styles. Measure production HTML and browser hydration. Only if provably required, add a build step that emits scoped hash-based response headers for remaining required inline output.
3. **Cloudflare integration**: How the response headers (including CSP) are applied on Cloudflare Pages — `_headers` file, Workers Static Assets config, or both.
4. **Verification**: Local verification against an origin that applies the Cloudflare headers, and again on a deployment preview.
5. **Scope of exceptions**: Exact content hashes, not `unsafe-inline` or broad nonces.

## Options

1. Externalize authored code, measure built output, add Architect-owned build step for scoped hash headers only if provably required. Verify locally and on preview.
2. If the build can remove all executable inline output, keep current header and enforce that property against built HTML.

## Recommendation

Start with externalizing authored code. Measure the production HTML and browser hydration before choosing whether a build step is necessary. Keep the scoped exception limited to exact required content. Verify locally against an origin that applies the Cloudflare headers, and again on a deployment preview.

## Required before merge

- ADR written under `docs/adr/` (Architect-owned)
- Human approval recorded
- Implementation only after approval
- Security sign-off on the integrated build