# ADR 004 — Local SVG charts with data tables

**Status:** Proposed for human approval

**Date:** 2026-11-29

Render the budget, monthly summary, and net worth charts with small SVG components. Generate each chart and its visible data-table alternative from the same domain series. Use the design tokens, signed labels or distinct markers where appropriate, and a descriptive title and summary. Keep keyboard access in the associated controls and table. Respect reduced motion and handle empty, future, and all-zero series.

A small bundled charting library would provide scales and axes, but three straightforward charts fit local SVG and incur no additional runtime dependency. Revisit this choice via the Orchestrator if the implementation needs substantially more chart behavior.
