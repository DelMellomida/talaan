# Question 001 — QA to Architect via Orchestrator

**Blocking?** Yes for executing the axe and Lighthouse gates from a frozen installation. Other harness work can proceed.

## Question

Can the Architect add the development dependencies `@axe-core/playwright` and `@lhci/cli`, with the matching lockfile entries? Please also provide:

- `a11y`: `playwright test tests/a11y`
- `lighthouse`: `lhci autorun --config=./lighthouserc.cjs`

## Options

1. Keep both tools pinned via the repository's package and lockfile and use them only as local test tooling.
2. Install the tools outside the repository for every test run.

## Recommendation

Use option 1 so CI and local checks share the same versions. Lighthouse uses local Chrome and reports stay local.
