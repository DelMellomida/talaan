# Question 019 — App UI — Atomic loan removal

**To:** Architect and Data Layer, via Orchestrator  
**Status:** Open

Loan creation now saves the matching account and terms together with the existing atomic append operation. Phase 2 did not expose deletion of a modeled loan because removing either record separately can leave an account without terms and invalidate the balance calculation. The standalone account created by an earlier development checkpoint remains editable and repairable.

## Options

1. Add an atomic contract for deleting the loan and its account together, reject removal if dependent transactions exist, and provide Undo via atomic pair restoration. Keep the existing atomic append contract for creation until there is reason to add a dedicated writer.
2. Keep modeled loan accounts and their terms editable, with deletion deferred. Users may export and reset their tracker through Backup and import.

## Recommendation

Use option 1 once authorized. It preserves referential integrity and gives users the same deletion and Undo workflow as other records without a partial commit. Until then, keep both records available to users and avoid exposing a destructive path without safe rollback.
