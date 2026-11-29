# ADR 001 — Preact for the client-side tracker

**Status:** Proposed for human approval

**Date:** 2026-11-29

Use Preact with Astro's official integration as the sole island framework. Build the public site as static Astro HTML. Mount the tracker as a client-only island on `/app` so IndexedDB access stays in the browser. Keep the app's entry point and state in App UI's lane. Keep domain and persistence contracts framework-independent.

Preact fits the strict TypeScript and JSX toolchain in the scaffold. Svelte also has an official Astro integration and would satisfy the spec, but Preact allows the tracker and shared UI to use standard TypeScript modules and JSX without introducing a second component language. Keep framework code local to the build and revisit the route's JavaScript budget with QA once the island has real screens.

The runtime dependencies are Astro for the static generator, Preact for interactive rendering, and the Astro integration that joins the two. Development dependencies cover type-checking (TypeScript, Node types, and Astro Check), linting (ESLint, its JS rules, TypeScript ESLint, and the Astro plugin), formatting (Prettier and its Astro plugin), and tests (Vitest and Playwright). Keep axe and Lighthouse in QA's Phase 1 harness.

References: [Astro Preact integration](https://docs.astro.build/en/guides/integrations-guide/preact/), [Astro islands](https://docs.astro.build/en/concepts/islands/).
