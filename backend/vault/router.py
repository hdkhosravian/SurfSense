"""Vault keyring CRUD (10-min fresh auth + PBKDF2>=600k), immutable hash-chained audit logs, and Qdrant purge on opt-out."""

from __future__ import annotations

import hashlib
import json
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import select, text

from access_control.workspace_guard import resolve_tenant_qdrant_collections
from auth.dependency import require_fresh_user, require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import (
    SecurityAuditEventRow,
    VaultKeyringRow,
    VectorSyncOutboxRow,
    WorkspaceRow,
)
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

router = APIRouter(prefix="/vault", tags=["vault"])


class KeyringPayload(ApiModel):
    version: int = 1
    kdf_algorithm: Literal["PBKDF2-SHA256"] = "PBKDF2-SHA256"
    kdf_iterations: int = Field(default=600000, ge=600000, le=2_000_000)
    kdf_salt_b64: str
    verification_token: dict[str, Any]
    wrapped_workspace_deks: dict[str, Any] = {}
    recovery_code_hash: str | None = None


class UpsertKeyringBody(ApiModel):
    keyring: KeyringPayload | None = None
    version: int = 1
    kdf_algorithm: Literal["PBKDF2-SHA256"] = "PBKDF2-SHA256"
    kdf_iterations: int = Field(default=600000, ge=600000, le=2_000_000)
    kdf_salt_b64: str | None = None
    verification_token: dict[str, Any] | None = None
    wrapped_workspace_deks: dict[str, Any] = {}
    recovery_code_hash: str | None = None


class AppendAuditBody(ApiModel):
    workspace_id: str | None = None
    action: str | None = None
    event_type: str | None = None
    summary: str | None = None
    severity: Literal["info", "warning", "critical"] = "info"
    details: dict[str, Any] = {}


class VaultIndexingPolicyBody(ApiModel):
    vault_enabled: bool | None = None
    vault_server_indexing_opt_in: bool
    pii_redaction_mode: Literal["none", "local_strict"] = "local_strict"


def compute_audit_entry_hash(
    *,
    prev_hash: str,
    owner_id: str,
    actor_uid: str,
    workspace_id: str | None,
    action: str,
    severity: str,
    details: dict[str, Any] | None = None,
) -> str:
    """Compute canonical compact sorted-key JSON SHA-256 hash matching client verifyAuditChain (v2)."""
    canonical = json.dumps(
        {
            "v": "lenz-audit-v2",
            "prev": prev_hash,
            "owner": owner_id,
            "actor": actor_uid,
            "ws": workspace_id,
            "action": action,
            "severity": severity,
            "details": details or {},
        },
        sort_keys=True,
        ensure_ascii=False,
        separators=(",", ":"),
    )
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


async def append_hash_chained_audit(
    session: Any,
    *,
    owner_id: str,
    actor_uid: str,
    workspace_id: str | None,
    action: str,
    severity: str = "info",
    details: dict[str, Any] | None = None,
) -> SecurityAuditEventRow:
    """Append an immutable SHA-256 hash-chained audit entry serialized per tenant via advisory lock."""
    # Prevent concurrent requests for the same owner from forking prev_hash.
    await session.execute(
        text("SELECT pg_advisory_xact_lock(hashtext(:lock_key))"),
        {"lock_key": f"audit:{owner_id}"},
    )
    last = (
        await session.execute(
            select(SecurityAuditEventRow)
            .where(SecurityAuditEventRow.owner_id == owner_id)
            .order_by(SecurityAuditEventRow.seq.desc())
            .limit(1)
        )
    ).scalars().first()
    prev_hash = last.entry_hash if last is not None else ("0" * 64)
    clean_action = sanitize_bounded_text(action, 96)
    clean_details = details or {}
    entry_hash = compute_audit_entry_hash(
        prev_hash=prev_hash,
        owner_id=owner_id,
        actor_uid=actor_uid,
        workspace_id=workspace_id,
        action=clean_action,
        severity=severity,
        details=clean_details,
    )
    row = SecurityAuditEventRow(
        id=f"aud_{uuid.uuid4().hex[:16]}",
        owner_id=owner_id,
        workspace_id=workspace_id,
        actor_uid=actor_uid,
        action=clean_action,
        severity=severity,
        details=clean_details,
        prev_hash=prev_hash,
        entry_hash=entry_hash,
    )
    session.add(row)
    await session.flush()
    return row


@router.get("/keyring")
async def get_keyring(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(VaultKeyringRow, user.uid)
        if row is None:
            return {"keyring": None}
        return {
            "keyring": {
                "ownerId": row.owner_id,
                "version": row.version,
                "kdfAlgorithm": row.kdf_algorithm,
                "kdfIterations": row.kdf_iterations,
                "kdfSaltB64": row.kdf_salt_b64,
                "verificationToken": row.verification_token,
                "wrappedWorkspaceDeks": row.wrapped_workspace_deks,
                "hasRecoveryCode": bool(row.recovery_code_hash),
                "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
            }
        }


@router.put("/keyring")
async def upsert_keyring(
    body: UpsertKeyringBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Create a Vault keyring or rotate an existing one (rotation requires <= 10 min fresh sign-in)."""
    import time

    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")

    payload = body.keyring
    version = payload.version if payload is not None else body.version
    kdf_algorithm = payload.kdf_algorithm if payload is not None else body.kdf_algorithm
    kdf_iterations = payload.kdf_iterations if payload is not None else body.kdf_iterations
    kdf_salt_b64 = payload.kdf_salt_b64 if payload is not None else body.kdf_salt_b64
    verification_token = payload.verification_token if payload is not None else body.verification_token
    wrapped_workspace_deks = payload.wrapped_workspace_deks if payload is not None else body.wrapped_workspace_deks
    recovery_code_hash = payload.recovery_code_hash if payload is not None else body.recovery_code_hash

    if not kdf_salt_b64 or verification_token is None:
        raise HTTPException(status_code=422, detail="kdfSaltB64 and verificationToken are required.")

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(VaultKeyringRow, user.uid)
        if row is None:
            row = VaultKeyringRow(
                owner_id=user.uid,
                version=version,
                kdf_algorithm=kdf_algorithm,
                kdf_iterations=kdf_iterations,
                kdf_salt_b64=kdf_salt_b64,
                verification_token=verification_token,
                wrapped_workspace_deks=wrapped_workspace_deks,
                recovery_code_hash=recovery_code_hash,
            )
            session.add(row)
            action = "vault.keyring.created"
        else:
            auth_settings = getattr(request.app.state, "auth_settings", None)
            max_age = getattr(auth_settings, "max_auth_age_seconds", 600)
            if int(time.time()) - int(user.auth_time or 0) > max_age:
                raise HTTPException(
                    status_code=403,
                    detail="Re-authentication required within the last 10 minutes to rotate Vault keyring.",
                )
            row.version = version
            row.kdf_algorithm = kdf_algorithm
            row.kdf_iterations = kdf_iterations
            row.kdf_salt_b64 = kdf_salt_b64
            row.verification_token = verification_token
            row.wrapped_workspace_deks = wrapped_workspace_deks
            if recovery_code_hash is not None:
                row.recovery_code_hash = recovery_code_hash
            action = "vault.keyring.rotated"

        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action=action,
            severity="warning",
            details={"kdfIterations": kdf_iterations, "version": version},
        )
        await session.flush()
        keyring_out = {
            "ownerId": row.owner_id,
            "version": row.version,
            "kdfAlgorithm": row.kdf_algorithm,
            "kdfIterations": row.kdf_iterations,
            "kdfSaltB64": row.kdf_salt_b64,
            "verificationToken": row.verification_token,
            "wrappedWorkspaceDeks": row.wrapped_workspace_deks,
            "hasRecoveryCode": bool(row.recovery_code_hash),
            "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
        }
    return {"saved": True, "action": action, "keyring": keyring_out}


@router.put("/workspaces/{workspace_id}/indexing-policy")
async def set_vault_indexing_policy(
    workspace_id: str,
    body: VaultIndexingPolicyBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_fresh_user),
) -> dict[str, Any]:
    """Toggle Vault encryption & opt-in server indexing; enabling Vault or revoking opt-in immediately purges Qdrant."""
    st = request.app.state
    pool = getattr(st, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(workspace_id, "workspace_id")

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws = await session.get(WorkspaceRow, ws_id)
        if ws is None or ws.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="Workspace not found.")

        was_vault_enabled = ws.vault_enabled
        was_opted_in = ws.vault_server_indexing_opt_in

        if body.vault_enabled is not None:
            ws.vault_enabled = body.vault_enabled
        ws.vault_server_indexing_opt_in = body.vault_server_indexing_opt_in
        ws.pii_redaction_mode = body.pii_redaction_mode if body.vault_server_indexing_opt_in else "none"

        # Purge Qdrant vectors whenever Vault is newly enabled without opt-in, or opt-in is revoked.
        newly_vaulted_without_opt_in = (not was_vault_enabled) and ws.vault_enabled and not ws.vault_server_indexing_opt_in
        opt_in_revoked = was_opted_in and not ws.vault_server_indexing_opt_in
        purged_qdrant = newly_vaulted_without_opt_in or opt_in_revoked

        target_collections: list[str] = []
        if purged_qdrant:
            target_collections = await resolve_tenant_qdrant_collections(session, user.uid)
            session.add(
                VectorSyncOutboxRow(
                    owner_id=user.uid,
                    operation="purge_container",
                    entity_id=ws_id,
                    payload_json={
                        "container_type": "workspace",
                        "collections": target_collections,
                    },
                )
            )

        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=ws_id,
            action="vault.indexing_policy.updated",
            severity="warning",
            details={
                "vaultEnabled": ws.vault_enabled,
                "vaultServerIndexingOptIn": ws.vault_server_indexing_opt_in,
                "piiRedactionMode": ws.pii_redaction_mode,
                "qdrantPurgeQueued": purged_qdrant,
            },
        )
        final_vault_enabled = ws.vault_enabled
        final_pii_mode = ws.pii_redaction_mode

    if purged_qdrant and getattr(st, "qdrant", None) is not None:
        try:
            await st.qdrant.purge_container_points(
                owner_id=user.uid,
                container_type="workspace",
                container_id=ws_id,
                collections=tuple(target_collections) if target_collections else None,
            )
        except Exception:
            pass

    return {
        "workspaceId": ws_id,
        "vaultEnabled": final_vault_enabled,
        "vaultServerIndexingOptIn": body.vault_server_indexing_opt_in,
        "piiRedactionMode": final_pii_mode,
        "qdrantPurged": purged_qdrant,
    }


@router.get("/audit-events")
async def list_audit_events(
    request: Request,
    limit: int = 100,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(SecurityAuditEventRow)
                .order_by(SecurityAuditEventRow.seq.desc())
                .limit(max(1, min(200, limit)))
            )
        ).scalars().all()
        return {
            "events": [
                {
                    "id": r.id,
                    "seq": r.seq,
                    "ownerId": r.owner_id,
                    "workspaceId": r.workspace_id,
                    "actorUid": r.actor_uid,
                    "action": r.action,
                    "severity": r.severity,
                    "details": r.details,
                    "prevHash": r.prev_hash,
                    "entryHash": r.entry_hash,
                    "hashVersion": "lenz-audit-v2",
                    "createdAt": r.created_at.isoformat() if r.created_at else None,
                }
                for r in rows
            ]
        }


@router.post("/audit-events", status_code=201)
async def create_audit_event(
    body: AppendAuditBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    resolved_action = (body.action or body.event_type or "").strip()
    if not resolved_action:
        raise HTTPException(status_code=422, detail="action or eventType is required.")
    merged_details = dict(body.details or {})
    if body.summary:
        merged_details.setdefault("summary", sanitize_bounded_text(body.summary, 600))
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id else None
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=ws_id,
            action=resolved_action,
            severity=body.severity,
            details=merged_details,
        )
        return {"id": row.id, "seq": row.seq, "entryHash": row.entry_hash, "hashVersion": "lenz-audit-v2"}
