# Firestore Security Specification — Lenz Research

## Data Invariants
1. Every document under `/users/{userId}/...` belongs strictly to `request.auth.uid == userId` with a verified email (`request.auth.token.email_verified == true`).
2. Subcollection records (`documents`, `chunks`, `tables`, `facts`, `threads`) cannot be created unless their parent `/users/{userId}/workspaces/{workspaceId}` exists and belongs to the same owner (`ownerId == request.auth.uid`).
3. Immutable fields (`id`, `ownerId`, `workspaceId`, `documentId`, `createdAt`) cannot be altered after creation.
4. `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
5. No shadow/ghost fields are allowed (`keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update).
6. All document IDs must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`. All strings and arrays enforce explicit upper size bounds.
7. PII (`email` in `/users/{userId}`) is strictly isolated to `isOwner(userId)` — never readable by other authenticated users.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read/write** on `/users/u1/workspaces/ws1`.
2. **Cross-user PII read** (`u2` attempts `get` on `/users/u1`).
3. **Cross-user workspace list** (`u2` attempts `list` on `/users/u1/workspaces`).
4. **Identity spoofing on create** (`u1` creates workspace with `ownerId: "u2"`).
5. **Unverified email write** (`request.auth.token.email_verified == false`).
6. **Shadow/ghost field injection** (`isAdmin: true` or `role: "superadmin"` added to user or workspace payload).
7. **Orphaned subcollection create** (creating a chunk or fact under a non-existent `workspaceId`).
8. **ID poisoning** (document ID containing spaces, slashes, or 200+ characters).
9. **Immutable field tampering** (attempting to update `ownerId` or `createdAt` on an existing document).
10. **Client-forged timestamp** (supplying a past/future `createdAt` or `updatedAt` instead of `request.time`).
11. **Value/Size poisoning** (sending a 25KB `title` or an array exceeding bounded `.size()` limits).
12. **Type poisoning on whitelisted update key** (updating `name` on workspace to a boolean or number).
