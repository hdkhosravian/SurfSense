# Firestore Security Specification — Lenz Research

## Data Invariants
1. Every document under `/users/{userId}/...` belongs strictly to `request.auth.uid == userId` with a verified email (`request.auth.token.email_verified == true`) for all write operations.
2. Subcollection records (`documents`, `sections`, `chunks`, `tables`, `facts`, `threads`) cannot be created unless their parent `/users/{userId}/workspaces/{workspaceId}` (or `/users/{userId}/globalLibrary/main`) exists and belongs to the same owner (`ownerId == userId`).
3. Immutable fields (`id`, `ownerId`, `workspaceId`, `libraryId`, `documentId`, `createdAt`) cannot be altered after creation.
4. `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
5. No shadow/ghost fields are allowed (`keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update), including nested `scope`, `ragConfig` (including `parentMaxTokens`, `childMaxTokens`, `enableSemanticBoundarySplit`, `enableFullSchemaExtraction`, `privacyCloudGate`), `utilityLlm`, `visionParseLlm`, and `reranker` maps on workspaces.
6. All document and path IDs (`userId`, `workspaceId`, and subcollection IDs) must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`. All strings, arrays (including section `domains`, `entities`, `temporalSpans`, `definedTerms`, `keyClaimsOrEvents`, `adaptiveAttributes`, `sensitivityFlags`), and numeric configuration knobs (`topK`, `neighborWindowSize`, `candidatePool`, `parentMaxTokens`, `childMaxTokens`) enforce explicit upper/lower bounds.
7. `UserProfile.photoURL` must be empty or start with `https://` (`<= 1000` chars) to block `javascript:` or non-HTTPS URI injection.
8. PII (`email` in `/users/{userId}`) is strictly isolated to `isOwner(userId)` — never readable by other authenticated users.
9. Zero-Knowledge Vault Keyring (`/users/{userId}/vault/keyring`) enforces `kdf == 'PBKDF2-SHA256'`, `iterations >= 600000`, valid `EncryptedEnvelope` verifiers, bounded `wrappedWorkspaceDeks` (`<= 64`), and requires fresh authentication (`auth_time` within 10 minutes) for passphrase/salt/keyVersion rotation or keyring deletion.
10. Security Audit Logs (`/users/{userId}/securityAuditLogs/{eventId}`) are strictly append-only (`update` and `delete` unconditionally denied), owner-scoped, and validate 64-char hex SHA-256 `prevHash`/`eventHash` fields.
11. Workspace, Document, Section, Chunk, Table, Fact, and Thread documents accept an optional bounded `encryptedPayload` (`v == 1`, `iv` 12..64 chars, `ct` 16..700000 chars, `keyVersion >= 1`) so zero-knowledge encrypted envelopes validate seamlessly alongside legacy unencrypted records.
12. Multi-user sharing uses `/accessGrants/{grantId}`, hash-keyed `/shareLinks/{linkId}`, and compiled O(1) member gates at `/users/{ownerId}/workspaces/{workspaceId}/members/{memberUid}` and `/users/{ownerId}/globalLibrary/main/members/{memberUid}`. Collaborator reads and writes on shared workspaces, Global Library, documents, sections, chunks, tables, facts, and threads are gated strictly by verified email (`email_verified == true`), active/unexpired member gate status, and explicit deny lists (`deniedFolderIds`, `deniedDocumentIds`).
13. Non-owners can NEVER list `/users` or `/shareLinks`. Email invite acceptance and share-link redemption strictly cross-verify the owner-issued grant or active unexpired share link in Firestore (`get()` / `getAfter()`), blocking role escalation and expired/revoked link reuse.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write** on `/users/u1/workspaces/ws1`, `/users/u1/vault/keyring`, `/accessGrants/g1`, or `/shareLinks/link_1`.
2. **Cross-user PII or keyring read** (`u2` attempts `get` on `/users/u1` or `/users/u1/vault/keyring`).
3. **Cross-user workspace, shareLink, or audit log list** (`u2` attempts `list` on `/users/u1/workspaces`, `/shareLinks`, or `/users/u1/securityAuditLogs`).
4. **Identity spoofing on create** (`u1` creates workspace, keyring, audit event, or grant with `ownerId: "u2"`).
5. **Unverified email write or invite claim** (`request.auth.token.email_verified == false` attempting to claim an invite or write a document).
6. **Shadow/ghost field injection** (`isAdmin: true`, `role: "superadmin"`, or unknown keys inside `scope`/`ragConfig`/`encryptedPayload`/`wrappedSharedDek`).
7. **Orphaned subcollection create** (creating a chunk, fact, or member gate under a non-existent `workspaceId`).
8. **ID poisoning** (`userId`, `workspaceId`, `grantId`, or `linkId` containing spaces, slashes, or 200+ characters).
9. **Immutable field tampering & audit log tampering** (attempting to update `ownerId`/`createdAt`, or attempting any `update`/`delete` on `/users/u1/securityAuditLogs/{eventId}`).
10. **Client-forged timestamp** (supplying a past/future `createdAt` or `updatedAt` instead of `request.time`).
11. **Share-link role escalation & expired link redemption** (redeeming a `viewer` share link while claiming `role: "admin"`, or redeeming an expired/revoked/maxed-out share link).
12. **Denied-folder bypass & self-escalated member gate** (collaborator attempting to read a document inside `deniedFolderIds`, or writing `containerRole: "admin"` to their own `members/{uid}` gate without a matching owner-issued grant).
