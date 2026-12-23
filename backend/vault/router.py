"""Vault keyring CRUD (10-min fresh auth + PBKDF2>=600k), immutable hash-chained audit logs, and Qdrant purge on opt-out."""

from __future__ import annotations

import hashlib
import json
import logging
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import select, text
from sqlalchemy.dialects.postgresql import insert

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
from ingestion.router import prepare_reindex_all, start_jobs
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/vault", tags=["vault"])


class CipherEnvelope(ApiModel):
    v: Literal[1]
    iv: str = Field(min_length=1, max_length=64)
    ct: str = Field(min_length=1, max_length=4096)
    key_version: int = Field(ge=1)


class WrappedWorkspaceDek(ApiModel):
    iv: str = Field(min_length=1, max_length=64)
    wrapped_key: str = Field(min_length=1, max_length=512)
    recovery_iv: str = Field(min_length=1, max_length=64)
    recovery_wrapped_key: str = Field(min_length=1, max_length=512)
    key_version: int = Field(ge=1)


class KeyringRecord(ApiModel):
    """The browser's key record. Every value is public or already encrypted; the server never opens it."""

    kdf: Literal["PBKDF2-SHA256"]
    iterations: int = Field(ge=600000, le=2_000_000)
    salt: str = Field(min_length=8, max_length=128)
    recovery_salt: str = Field(min_length=8, max_length=128)
    key_version: int = Field(ge=1)
    verifier: CipherEnvelope
    recovery_verifier: CipherEnvelope
    wrapped_recovery_key: CipherEnvelope | None = None
    wrapped_workspace_deks: dict[str, WrappedWorkspaceDek] = Field(max_length=2000)
    idle_timeout_minutes: int = Field(ge=1, le=1440)


class SaveKeyringBody(ApiModel):
    keyring: KeyringRecord
    # The save that the browser last read. Without it, only a first keyring can be stored.
    expected_version: int | None = None
    rotate: bool = False


class AppendAuditBody(ApiModel):
    workspace_id: str | None = None
    event_type: str = Field(min_length=1, max_length=64, pattern=r"^[a-z][a-z0-9_]*$")
    summary: str = Field(default="", max_length=600)
    severity: Literal["info", "warning", "critical"] = "info"


class VaultIndexingPolicyBody(ApiModel):
    vault_enabled: bool | None = None
    vault_server_indexing_opt_in: bool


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


def _serialize_keyring(row: VaultKeyringRow | None) -> dict[str, Any]:
    return {"keyring": row.record if row else None, "version": row.version if row else None}


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool


@router.get("/keyring")
async def get_keyring(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        return _serialize_keyring(await session.get(VaultKeyringRow, user.uid))


@router.put("/keyring")
async def save_keyring(
    body: SaveKeyringBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Store the first keyring, or replace one that the caller has read (with a recent sign-in)."""
    record = body.keyring.model_dump(by_alias=True, exclude_none=True)
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        row = await session.get(VaultKeyringRow, user.uid, with_for_update=True)
        if row is None:
            inserted = await session.execute(
                insert(VaultKeyringRow)
                .values(owner_id=user.uid, version=1, record=record)
                .on_conflict_do_nothing()
            )
            row = await session.get(VaultKeyringRow, user.uid) if inserted.rowcount else None
            action = "vault.keyring.created"
        else:
            # Lost keys cannot be made again, so a browser that failed to load them must not replace them.
            if body.expected_version != row.version:
                row = None
            else:
                await require_fresh_user(request, user)
                key_changed = row.record is not None and row.record.get("keyVersion") != record["keyVersion"]
                if key_changed and not body.rotate:
                    row = None
                else:
                    row.record = record
                    row.version += 1
            action = "vault.keyring.rotated" if body.rotate else "vault.keyring.updated"
        if row is None:
            raise HTTPException(
                status_code=409,
                detail="کلیددان گاوصندوق در دستگاه دیگری تغییر کرده است. صفحه را تازه کنید و دوباره تلاش کنید.",
            )
        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action=action,
            severity="warning" if body.rotate else "info",
            details={"kdfIterations": record["iterations"], "version": row.version},
        )
        return _serialize_keyring(row)


@router.put("/workspaces/{workspace_id}/indexing-policy")
async def set_vault_indexing_policy(
    workspace_id: str,
    body: VaultIndexingPolicyBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_fresh_user),
) -> dict[str, Any]:
    """Toggle Vault encryption & opt-in server indexing; enabling Vault or revoking opt-in immediately purges Qdrant."""
    st = request.app.state
    pool = _db_pool(request)
    ws_id = validate_safe_id(workspace_id, "workspace_id")

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws = await session.get(WorkspaceRow, ws_id)
        if ws is None or ws.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="فضای کاری پیدا نشد.")

        was_vault_enabled = ws.vault_enabled
        was_opted_in = ws.vault_server_indexing_opt_in

        if body.vault_enabled is not None:
            ws.vault_enabled = body.vault_enabled
        ws.vault_server_indexing_opt_in = body.vault_server_indexing_opt_in

        # Purge Qdrant vectors whenever Vault is newly enabled without opt-in, or opt-in is revoked.
        newly_vaulted_without_opt_in = (not was_vault_enabled) and ws.vault_enabled and not ws.vault_server_indexing_opt_in
        opt_in_revoked = was_opted_in and not ws.vault_server_indexing_opt_in
        purged_qdrant = newly_vaulted_without_opt_in or opt_in_revoked

        # Its vectors went when the vault closed, so opening it again must build them again.
        was_closed = was_vault_enabled and not was_opted_in
        is_open = not ws.vault_enabled or ws.vault_server_indexing_opt_in
        reindex_jobs = (
            await prepare_reindex_all(st, session, user.uid, workspace_id=ws_id) if was_closed and is_open else []
        )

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
                "qdrantPurgeQueued": purged_qdrant,
            },
        )
        final_vault_enabled = ws.vault_enabled

    await start_jobs(st, reindex_jobs)

    # The queued operation does the same work later, so a failure here only means "not yet".
    purged_now = False
    if purged_qdrant and getattr(st, "qdrant", None) is not None:
        try:
            await st.qdrant.purge_container_points(
                owner_id=user.uid,
                container_type="workspace",
                container_id=ws_id,
                collections=tuple(target_collections) if target_collections else None,
            )
            purged_now = True
        except Exception as exc:
            logger.warning("Vector purge for workspace %s is left to the worker: %s", ws_id, exc)

    return {
        "workspaceId": ws_id,
        "vaultEnabled": final_vault_enabled,
        "vaultServerIndexingOptIn": body.vault_server_indexing_opt_in,
        "qdrantPurged": purged_now,
        "qdrantPurgeQueued": purged_qdrant and not purged_now,
    }


def _serialize_audit_event(row: SecurityAuditEventRow) -> dict[str, Any]:
    return {
        "id": row.id,
        "seq": row.seq,
        "ownerId": row.owner_id,
        "workspaceId": row.workspace_id,
        "actorUid": row.actor_uid,
        "action": row.action,
        "severity": row.severity,
        "details": row.details,
        "prevHash": row.prev_hash,
        "entryHash": row.entry_hash,
        "hashVersion": "lenz-audit-v2",
        "createdAt": row.created_at.isoformat() if row.created_at else None,
    }


@router.get("/audit-events")
async def list_audit_events(
    request: Request,
    limit: int = 100,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Return the newest events first."""
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(SecurityAuditEventRow)
                # One chain per owner: an admin's view of another owner's events would break verification.
                .where(SecurityAuditEventRow.owner_id == user.uid)
                .order_by(SecurityAuditEventRow.seq.desc())
                .limit(max(1, min(200, limit)))
            )
        ).scalars().all()
        return {"events": [_serialize_audit_event(r) for r in rows]}


@router.post("/audit-events", status_code=201)
async def create_audit_event(
    body: AppendAuditBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Record something that happened only in the browser, such as a locked vault."""
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id else None
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        row = await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=ws_id,
            # The prefix keeps a browser from writing an entry that looks like one of the server's own.
            action=f"client.{body.event_type}",
            severity=body.severity,
            details={"summary": sanitize_bounded_text(body.summary, 600)},
        )
        return {"event": _serialize_audit_event(row)}
