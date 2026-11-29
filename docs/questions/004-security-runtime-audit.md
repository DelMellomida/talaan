# Question 004 — Security to Orchestrator and Architect

**Blocking?** No for merging the Phase 1 security draft. Blocks release review until reachability and remediation are resolved.

## Question

Can the Architect update the Astro dependency chain and coordinate integration checks? The inherited runtime audit reported 12 advisories, including a [critical Astro advisory](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) and three high sharp advisories. The registry reported fixed versions through Astro 7.4.7 and sharp 0.35.5 for the advisories returned by this audit. Check the current registry guidance and integration compatibility at the time of the update.

## Options

1. Upgrade the Astro toolchain to patched versions, rerun the audit and full build/browser gates, then reassess remaining advisories with Security.
2. If a timely compatible patch cannot be used, document exact affected code paths, what production and build configurations can reach them, and compensating controls. Request explicit release acceptance for any remaining critical or high item.

## Recommendation

Use a patched compatible toolchain. Production is asset-only, but that topology does not establish that all advisories are unreachable in builds or later implementation. Keep asset-only deployment and synthetic fixtures.

## Orchestrator decision (2026-11-30, human-approved)

Architect: fix now the **critical Astro advisory** and the **three high `sharp` advisories**.
Re-run `pnpm audit --prod` (and a full `pnpm audit`) afterwards and report in your handoff exactly
what remains and why each remaining item is acceptable (unreachable in an assets-only static build,
no fixed version, dev-only, etc.). Moderate and low items may wait. Do not merge until lint,
typecheck, unit tests, and build are green on the updated toolchain.
