# Question 003 — Security to Orchestrator

**Blocking?** No for the Phase 1 draft. Blocks release verification for any page that still needs inline runtime code.

## Question

Who will integrate the final Astro build with the strict Cloudflare header policy? Inline executable scripts or styles emitted by Astro or authored in the source are blocked by the Phase 1 policy. A CSP meta tag does not relax a separately enforced response header.

## Options

1. Externalize authored scripts and styles, then have the Architect add a build step that emits scoped hash-based response headers for remaining required inline output. Preserve header-only directives and check Cloudflare rule and line limits.
2. If the build can remove all executable inline output, keep the current header and enforce that property against the built HTML.

## Recommendation

Start with externalizing authored code. Measure the production HTML and browser hydration before choosing whether an Architect-owned build step is necessary. Keep the scoped exception limited to exact required content. Verify locally against an origin that applies the Cloudflare headers, and again on a deployment preview.

## Orchestrator decision (2026-11-30, human-approved)

Security **and** Architect: jointly write a short ADR (under `docs/adr/`, Architect-owned) that
proposes the CSP/build-integration approach. Present it to the human for approval **before** any
merge. Hard constraint: **do not loosen the CSP to make the build pass.** The proposal must keep
the strict header policy and instead externalize authored scripts/styles and, only if provably
required, scope any inline exception to exact build hashes. Record the decision in the ADR and
hand back; do not implement until the human approves.
