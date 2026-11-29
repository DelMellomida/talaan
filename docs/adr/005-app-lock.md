# ADR 005 — Optional passphrase encryption for the app lock

**Status:** Proposal for human approval

**Date:** 2026-11-29

Recommend an opt-in lock that encrypts financial records in IndexedDB. Use Web Crypto AES-GCM authenticated encryption and a non-extractable key derived in the browser from the passphrase with PBKDF2-HMAC-SHA-256. Use a random salt, a unique IV for every encryption under a key, and versioned encryption metadata. Security & Privacy should review the work factor on supported mobile devices, the authenticated data model, and what metadata remains visible before any implementation is enabled.

The passphrase is required to unlock. Keep the derived key in memory for the unlocked session and drop active key and data references on lock or reload. Coordinate multiple tabs so an older tab cannot reopen the vault or write plaintext after a lock or migration. Enabling, disabling, or rotating the lock must preserve an intact database on failure. Verify with recovery, interrupted migration, wrong-passphrase, tampering, and plaintext-leak tests before release.

The lock is intended to protect an encrypted database copied or inspected while the app is closed or locked. A compromised browser, malicious same-origin script, or device access during an unlocked session can still expose data. Show a clear warning before enabling the lock that a forgotten passphrase cannot be recovered. Encourage users to create and verify a backup before enabling encryption. Password-encrypted exports are a separate v1 requirement and use a separate key derived from the backup password.

Alternatives are to defer the optional lock or offer a UI-only lock labeled as casual-access protection. Prefer deferral if encryption migration and privacy verification cannot be completed. A UI-only fallback would require a separate explicit approval because IndexedDB would remain readable.

Approval covers this design direction. A0.2 writes the proposal for review, and the Security & Privacy agent reviews it during Phase 1.

Reference: [W3C Web Cryptography API](https://www.w3.org/TR/webcrypto/).
