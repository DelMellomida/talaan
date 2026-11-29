# Question 003 — Data Layer to Security & Privacy

**Blocking?** Security review is required before app-lock implementation. Phase 1 backup and repository work can proceed.

## Question

Please review Web Locks for same-origin migration/rotation exclusivity, IndexedDB as the durable source of the lock epoch, and BroadcastChannel for prompt invalidation. Each access to sensitive state should be gated on the current epoch, including before rerender on visibility/resume. Guard persistent writes by verifying the expected epoch in the same IndexedDB transaction. Migration writes and commit should verify the active store and epoch. Broadcast only an invalidation signal with the epoch, never keys, plaintext or credentials. Require supported native primitives and leave the feature flag off on unsupported browsers.

## Options

1. Use Web Locks plus durable fencing and BroadcastChannel, with stale-tab, suspend/resume, abrupt-close and concurrent mutation tests.
2. Build a custom lock protocol in IndexedDB alone with leases and polling.

## My recommendation and why

Use option 1. The browser handles mutual exclusion and prompt notification. Persisted fencing keeps delayed or unavailable notifications from authorizing access by an old session. Review whether rendering protections and coordination on suspend/resume are enough for supported browsers, where retaining a key in a frozen tab can outlast a notification.
