# ADR 005 — Optional passphrase encryption for the app lock

**Status:** Approved design with a conditional release gate

**Date:** 2026-11-29

## Stored records and unlock

Offer an opt-in lock that encrypts every financial field in IndexedDB. Each stored financial record contains only an opaque record ID, schema version, and encrypted envelope. The envelope contains the IV and authenticated ciphertext. Keep the salt, work factor and key-check envelope as separate vault metadata. Use no IndexedDB indexes on date, category, amount, or other financial fields. At unlock, authenticate and decrypt every record into in-memory arrays before making data available. Core Logic runs its queries over those arrays. Record count, encrypted byte sizes, IDs, and schema versions remain visible.

Use Web Crypto AES-GCM with a unique IV per encryption under a key. Authenticate the logical table name, record ID, and schema version as additional authenticated data. Encode those fields canonically as UTF-8 JSON of an ordered tuple of two strings and one integer, with the table name selected from a fixed allowlist. Reconstruct the expected tuple from the read context so moving ciphertext across records, tables, or versions fails authentication. A small authenticated key-check blob uses a distinct additional-data context and its own unique IV. Validate that blob before attempting to decrypt the records.

Require at least 15 characters, with a strength hint recommending several unrelated words and discouraging reused or predictable passphrases. Derive a non-extractable key using PBKDF2-HMAC-SHA-256 with a fresh random salt per key and versioned settings. Native Web Crypto has no memory-hard KDF. OWASP's current PBKDF2-HMAC-SHA-256 guidance is 600,000 iterations, verified 2026-11-29. Apply at least that floor and recheck current guidance before implementation. Measure derivation and end-to-end unlock separately on a supported low-end physical phone using 10,000 realistic synthetic transactions and associated records. The 95th percentile from passphrase submission to usable UI must be at most 2 seconds. Document the device, browser, sample count, timings, and dataset. If the work-factor and latency gates cannot both be met, defer the lock and keep the work factor intact.

## Migration and lock lifecycle

Prompt users to download and verify a backup before enabling, disabling, or rotating the lock. Write migration output to a new destination store. Enabling and rotating write an encrypted destination. Disabling writes a plaintext destination. Verify every record against the source before switching active stores. Enabling and rotating require decrypting and authenticating every destination record. Disabling requires decrypting and authenticating every source record, then checking that the destination contains the same data. Quiesce writes and coordinate tabs during migration. Switch the active store only after verification, preserve the intact old store until explicit user confirmation, then remove it. Disclose when a plaintext copy exists during the transition and that deleting a browser store provides no guarantee of physical erasure. Report encryption as complete only after plaintext source removal.

Drop active key and decrypted data references on lock and reload. Provide a **Lock now** action and configurable idle auto-lock with a five-minute default. Coordinate across tabs so a stale tab cannot keep using unlocked data or write into a retired store after lock, rotation, or migration.

## Protection limits and backups

The lock protects the encrypted vault from inspection while closed or locked. A malicious same-origin script can use an unlocked non-extractable key even though it cannot export the raw key. Keyloggers, malware, memory inspection, and swap can expose passphrases or plaintext. An older valid vault copy can be restored without detection by per-record authentication. Security & Privacy owns the precise user-facing explanation.

Offer encrypted export first. Warn that plaintext JSON, CSV, and XLSX exports are readable by anyone with access to the file. Encrypted backups derive a separate key from the backup password. A forgotten app passphrase cannot be recovered. Data recovery means restoring a backup the user can open.

## Verification and release

Implement behind a feature flag after the core app works. Test wrong passphrases, key-check authentication, record tampering and substitution, plaintext absence and index absence at rest, interrupted enable/disable/rotation, restoring from a backup, stale tabs, manual and idle locking, export warnings, and the phone unlock benchmark. Make the v1 go/no-go decision at the end of Phase 2. Ship the lock in v1 only if every gate passes and Security & Privacy signs off. Otherwise defer it to v1.1. The lock requires encryption at rest in either release.

References:

- [OWASP Password Storage Cheat Sheet, PBKDF2 guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#pbkdf2)
- [W3C Web Cryptography API](https://www.w3.org/TR/webcrypto/)
