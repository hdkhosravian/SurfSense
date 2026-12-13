# Firestore Security Specification — Lenz Research

## Data Invariants
1. Every document under `/users/{userId}/...` belongs strictly to `request.auth.uid == userId` with a verified email (`request.auth.token.email_verified == true`) for all write operations.
2. Subcollection records (`documents`, `chunks`, `tables`, `facts`, `threads`) cannot be created unless their parent `/users/{userId}/workspaces/{workspaceId}` exists and belongs to the same owner (`ownerId == request.auth.uid`).
3. Immutable fields (`id`, `ownerId`, `workspaceId`, `documentId`, `createdAt`) cannot be altered after creation.
4. `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
5. No shadow/ghost fields are allowed (`keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update), including nested `scope`, `ragConfig`, `utilityLlm`, `visionParseLlm`, and `reranker` maps on workspaces.
6. All document and path IDs (`userId`, `workspaceId`, and subcollection IDs) must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`. All strings, arrays, and numeric configuration knobs (`topK`, `neighborWindowSize`, `candidatePool`) enforce explicit upper/lower bounds.
7. `UserProfile.photoURL` must be empty or start with `https://` (`<= 1000` chars) to block `javascript:` or non-HTTPS URI injection.
8. PII (`email` in `/users/{userId}`) is strictly isolated to `isOwner(userId)` — never readable by other authenticated users.
9. Zero-Knowledge Vault Keyring (`/users/{userId}/vault/keyring`) enforces `kdf == 'PBKDF2-SHA256'`, `iterations >= 600000`, valid `EncryptedEnvelope` verifiers, bounded `wrappedWorkspaceDeks` (`<= 64`), and requires fresh authentication (`auth_time` within 10 minutes) for passphrase/salt/keyVersion rotation or keyring deletion.
10. Security Audit Logs (`/users/{userId}/securityAuditLogs/{eventId}`) are strictly append-only (`update` and `delete` unconditionally denied), owner-scoped, and validate 64-char hex SHA-256 `prevHash`/`eventHash` fields.
11. Workspace, Document, Chunk, Table, Fact, and Thread documents accept an optional bounded `encryptedPayload` (`v == 1`, `iv` 12..64 chars, `ct` 16..700000 chars, `keyVersion >= 1`) so zero-knowledge encrypted envelopes validate seamlessly alongside legacy unencrypted records.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write** on `/users/u1/workspaces/ws1` or `/users/u1/vault/keyring`.
2. **Cross-user PII or keyring read** (`u2` attempts `get` on `/users/u1` or `/users/u1/vault/keyring`).
3. **Cross-user workspace or audit log list** (`u2` attempts `list` on `/users/u1/workspaces` or `/users/u1/securityAuditLogs`).
4. **Identity spoofing on create** (`u1` creates workspace, keyring, or audit event with `ownerId: "u2"`).
5. **Unverified email write** (`request.auth.token.email_verified == false`).
6. **Shadow/ghost field injection** (`isAdmin: true`, `role: "superadmin"`, or unknown keys inside `scope`/`ragConfig`/`encryptedPayload`).
7. **Orphaned subcollection create** (creating a chunk or fact under a non-existent `workspaceId`).
8. **ID poisoning** (`userId`, `workspaceId`, or document ID containing spaces, slashes, or 200+ characters, or writing `/users/u1/vault/otherDoc`).
9. **Immutable field tampering & audit log tampering** (attempting to update `ownerId`/`createdAt`, or attempting any `update`/`delete` on `/users/u1/securityAuditLogs/{eventId}`).
10. **Client-forged timestamp** (supplying a past/future `createdAt` or `updatedAt` instead of `request.time`).
11. **Value/Size poisoning & weak KDF downgrade** (sending `iterations: 1000`, invalid `prevHash`, 25KB `title`, `topK > 50`, or `photoURL: "javascript:alert(1)"`).
12. **Stale session passphrase rotation** (attempting to mutate `salt`/`verifier`/`keyVersion` on `/users/u1/vault/keyring` with `auth_time` older than 10 minutes).
