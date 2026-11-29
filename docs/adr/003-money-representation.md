# ADR 003 — Integer centavos for money

**Status:** Proposed for human approval

**Date:** 2026-11-29

Store and exchange money as integer minor units. For PHP, one peso is 100 centavos. Use a named integer money type in TypeScript and safe-integer validation at every storage and import boundary. Parse decimal input from strings. Balance and budget arithmetic operates on integers, with overflow checks on aggregates. Formatting and conversion to chart coordinates happen at the presentation boundary.

Ratios and interest rates are separate quantities. Implement fractional loan math with explicit decimal precision or fixed-point arithmetic. Round monetary results to minor units at the agreed formula boundary and test the 0% rate, rounding edges, and a worked amortization example. Confirm any Excel parity ambiguity through the Orchestrator.

A decimal library for every balance calculation would also satisfy the spec and ease fractional arithmetic, but would add a dependency to regular addition and subtraction. Integer storage keeps backups straightforward and leaves room for decimal arithmetic in the loan implementation.
