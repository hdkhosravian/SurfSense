"""Complete RBAC access grants, delegated admin, incoming invites (accept/decline), global_library sharing, vault DEK sharing, and atomic share-link redemption."""

from __future__ import annotations

import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import delete, select, text

from access_control.workspace_guard import (
    compile_member_gate_sets,
    require_workspace_admin_access,
)
from workspaces.policy import expand_descendant_folder_ids
from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import (
    AccessGrantRow,
    CompiledMemberGateRow,
    DocumentRow,
    ShareLinkRow,
    WorkspaceRow,
)
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from vault.router import append_hash_chained_audit

router = APIRouter(prefix="/access", tags=["access-control"])

_ROLE_RANK: dict[str, int] = {"viewer": 1, "editor": 2, "admin": 3}


class CreateGrantBody(ApiModel):
    workspace_id: str | None = None
    target_type: Literal["workspace", "folder", "document", "global_library"]
    target_id: str
    member_uid: str | None = None
    member_email: str | None = None
    role: Literal["viewer", "editor", "admin"] = "viewer"
    effect: Literal["allow", "deny"] = "allow"
    status: Literal["pending", "accepted"] = "pending"
    wrapped_shared_dek: dict[str, Any] | None = None
    expires_in_hours: int | None = None


class CreateShareLinkBody(ApiModel):
    workspace_id: str
    target_type: Literal["workspace", "folder", "document"] = "workspace"
    target_id: str | None = None
    target_label: str | None = None
    role: Literal["viewer", "editor"] = "viewer"
    max_uses: int = 1
    expires_in_hours: int = 72
    password: str | None = None


class UpdateGrantBody(ApiModel):
    role: Literal["viewer", "editor", "admin"] | None = None
    effect: Literal["allow", "deny"] | None = None
    status: Literal["pending", "accepted", "declined"] | None = None
    expires_in_hours: int | None = None


class RedeemShareLinkBody(ApiModel):
    token: str
    password: str | None = None


class ResolveMemberBody(ApiModel):
    email: str


def _hash_share_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def _hash_share_password(token_hash: str, password: str | None) -> str | None:
    if not password or not password.strip():
        return None
    # Per-link domain-separated hash bound to the 256-bit token_hash salt.
    return hashlib.sha256(f"lenz-share-pw:{token_hash}:{password.strip()}".encode("utf-8")).hexdigest()


def _serialize_share_link(s: ShareLinkRow) -> dict[str, Any]:
    return {
        "id": s.id or f"lnk_{s.token_hash[:16]}",
        "tokenHash": s.token_hash,
        "workspaceId": s.workspace_id,
        "targetType": s.target_type,
        "targetId": s.target_id or s.workspace_id,
        "targetLabel": s.target_label,
        "tokenPreview": s.token_preview or f"{s.token_hash[:6]}…",
        "hasPassword": bool(s.password_hash),
        "role": s.role,
        "maxUses": s.max_uses,
        "usedCount": s.used_count,
        "revoked": s.revoked,
        "expiresAt": s.expires_at.isoformat() if s.expires_at else None,
        "createdAt": s.created_at.isoformat() if s.created_at else None,
    }


async def _workspace_target_ids(session: Any, ws: WorkspaceRow) -> tuple[set[str], set[str]]:
    """Collect valid folder IDs and document IDs belonging strictly to one workspace."""
    folder_ids = {str(f.get("id")) for f in (ws.folders or []) if isinstance(f, dict) and f.get("id")}
    doc_rows = (
        await session.execute(
            select(DocumentRow.id).where(
                DocumentRow.container_type == "workspace",
                DocumentRow.container_id == ws.id,
            )
        )
    ).all()
    doc_ids = {str(r[0]) for r in doc_rows}
    return folder_ids, doc_ids


async def _recompile_member_gate(
    session: Any,
    *,
    owner_id: str,
    workspace_id: str,
    member_uid: str,
) -> CompiledMemberGateRow | None:
    """Materialize allow/deny folder & document sets for accepted non-expired grants."""
    now = datetime.now(timezone.utc)
    ws = await session.get(WorkspaceRow, workspace_id)
    folder_ids, doc_ids = await _workspace_target_ids(session, ws) if ws is not None else (set(), set())

    grants = (
        await session.execute(
            select(AccessGrantRow).where(
                AccessGrantRow.owner_id == owner_id,
                AccessGrantRow.member_uid == member_uid,
                AccessGrantRow.status == "accepted",
            )
        )
    ).scalars().all()

    gate_id = f"{workspace_id}:{member_uid}"
    ws_folders = ws.folders if ws is not None and isinstance(ws.folders, list) else []
    compiled = compile_member_gate_sets(
        workspace_id=workspace_id,
        folders=ws_folders,
        valid_folder_ids=folder_ids,
        valid_doc_ids=doc_ids,
        grants=list(grants),
        now=now,
    )
    if compiled is None:
        await session.execute(delete(CompiledMemberGateRow).where(CompiledMemberGateRow.id == gate_id))
        return None

    row = await session.get(CompiledMemberGateRow, gate_id)
    if row is None:
        row = CompiledMemberGateRow(
            id=gate_id,
            owner_id=owner_id,
            workspace_id=workspace_id,
            member_uid=member_uid,
            role=compiled.role,
            allowed_folder_ids=list(compiled.allowed_folder_ids),
            denied_folder_ids=list(compiled.denied_folder_ids),
            allowed_document_ids=list(compiled.allowed_document_ids),
            denied_document_ids=list(compiled.denied_document_ids),
            expires_at=compiled.expires_at,
        )
        session.add(row)
    else:
        row.role = compiled.role
        row.allowed_folder_ids = list(compiled.allowed_folder_ids)
        row.denied_folder_ids = list(compiled.denied_folder_ids)
        row.allowed_document_ids = list(compiled.allowed_document_ids)
        row.denied_document_ids = list(compiled.denied_document_ids)
        row.expires_at = compiled.expires_at
    return row


async def recompile_all_workspace_gates(session: Any, ws: WorkspaceRow) -> None:
    """Recompile all member gates for a workspace (call after folder hierarchy mutations)."""
    existing_gates = (
        await session.execute(
            select(CompiledMemberGateRow.member_uid).where(
                CompiledMemberGateRow.workspace_id == ws.id,
                CompiledMemberGateRow.owner_id == ws.owner_id,
            )
        )
    ).all()
    for (member_uid,) in existing_gates:
        await _recompile_member_gate(
            session,
            owner_id=ws.owner_id,
            workspace_id=ws.id,
            member_uid=str(member_uid),
        )


def _serialize_grant(g: AccessGrantRow) -> dict[str, Any]:
    return {
        "id": g.id,
        "ownerId": g.owner_id,
        "workspaceId": g.workspace_id,
        "targetType": g.target_type,
        "targetId": g.target_id,
        "memberUid": g.member_uid,
        "memberEmail": g.member_email,
        "invitedByUid": g.invited_by_uid,
        "role": g.role,
        "effect": g.effect,
        "status": g.status,
        "wrappedSharedDek": g.wrapped_shared_dek,
        "expiresAt": g.expires_at.isoformat() if g.expires_at else None,
        "createdAt": g.created_at.isoformat() if g.created_at else None,
    }


@router.post("/resolve-member")
async def resolve_member_by_email(
    body: ResolveMemberBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Look up a registered collaborator by exact email address."""
    _ = user
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    email = body.email.strip().lower()
    if "@" not in email:
        raise HTTPException(status_code=400, detail="نشانی ایمیل معتبر نیست.")
    async with pool.session_factory() as session:
        async with session.begin():
            row = (
                await session.execute(
                    text("SELECT uid, email, display_name FROM lookup_user_by_email(:email)"),
                    {"email": email},
                )
            ).mappings().first()
    if row is None:
        return {"found": False, "member": None}
    return {
        "found": True,
        "member": {
            "uid": str(row["uid"]),
            "email": str(row["email"]),
            "displayName": str(row["display_name"] or ""),
        },
    }


@router.get("/grants/resolve-member")
async def resolve_member_by_email_get(
    email: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    return await resolve_member_by_email(ResolveMemberBody(email=email), request=request, user=user)


@router.get("/incoming")
@router.get("/grants/incoming")
async def list_incoming_grants(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """List pending and accepted collaboration invites shared with the authenticated user."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(AccessGrantRow)
                .where(
                    AccessGrantRow.member_uid == user.uid,
                    AccessGrantRow.status.in_(("pending", "accepted")),
                )
                .order_by(AccessGrantRow.created_at.desc())
            )
        ).scalars().all()

        ws_ids = {r.workspace_id for r in rows if r.workspace_id}
        ws_names: dict[str, str] = {}
        if ws_ids:
            ws_rows = (
                await session.execute(select(WorkspaceRow).where(WorkspaceRow.id.in_(ws_ids)))
            ).scalars().all()
            ws_names = {w.id: w.name for w in ws_rows}

        return {
            "grants": [
                {
                    **_serialize_grant(g),
                    "workspaceName": ws_names.get(g.workspace_id or "", "فضای اشتراکی"),
                }
                for g in rows
            ]
        }


@router.post("/grants/{grant_id}/accept")
async def accept_incoming_grant(
    grant_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Accept a pending collaboration invite via SECURITY DEFINER helper and compile the member's RBAC gate."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    gid = validate_safe_id(grant_id, "grant_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        try:
            res = (
                await session.execute(
                    text(
                        "SELECT grant_id, owner_id, workspace_id, role, status "
                        "FROM respond_to_access_grant(:gid, :uid, :email, 'accepted')"
                    ),
                    {"gid": gid, "uid": user.uid, "email": user.email or ""},
                )
            ).mappings().first()
        except Exception as exc:
            if "GRANT_EXPIRED" in str(exc):
                raise HTTPException(status_code=410, detail="مهلت این دعوت‌نامه به پایان رسیده است.") from exc
            raise

        if res is None:
            raise HTTPException(status_code=404, detail="دعوت‌نامه یافت نشد.")

        owner_id = str(res["owner_id"])
        workspace_id = str(res["workspace_id"]) if res["workspace_id"] else None
        if workspace_id:
            await session.execute(
                text("SELECT set_config('app.current_uid', :uid, true)"),
                {"uid": owner_id},
            )
            await _recompile_member_gate(
                session,
                owner_id=owner_id,
                workspace_id=workspace_id,
                member_uid=user.uid,
            )
            await append_hash_chained_audit(
                session,
                owner_id=owner_id,
                actor_uid=user.uid,
                workspace_id=workspace_id,
                action="access.grant.accepted",
                severity="info",
                details={"grantId": gid, "role": str(res["role"])},
            )
        grant = await session.get(AccessGrantRow, gid)
        return {
            "accepted": True,
            "grantId": gid,
            "grant": _serialize_grant(grant) if grant is not None else {
                "id": gid,
                "ownerId": owner_id,
                "workspaceId": workspace_id,
                "role": str(res["role"]),
                "status": "accepted",
            },
        }


@router.post("/grants/{grant_id}/decline")
async def decline_incoming_grant(
    grant_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Decline a pending invite or leave a shared workspace via SECURITY DEFINER helper."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    gid = validate_safe_id(grant_id, "grant_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        res = (
            await session.execute(
                text(
                    "SELECT grant_id, owner_id, workspace_id, role, status "
                    "FROM respond_to_access_grant(:gid, :uid, :email, 'declined')"
                ),
                {"gid": gid, "uid": user.uid, "email": user.email or ""},
            )
        ).mappings().first()
        if res is None:
            raise HTTPException(status_code=404, detail="دعوت‌نامه یافت نشد.")

        owner_id = str(res["owner_id"])
        workspace_id = str(res["workspace_id"]) if res["workspace_id"] else None
        if workspace_id:
            await session.execute(
                text("SELECT set_config('app.current_uid', :uid, true)"),
                {"uid": owner_id},
            )
            await _recompile_member_gate(
                session,
                owner_id=owner_id,
                workspace_id=workspace_id,
                member_uid=user.uid,
            )
        return {"declined": True, "grantId": gid}


@router.get("/grants")
async def list_all_grants(
    request: Request,
    workspace_id: str | None = None,
    workspaceId: str | None = None,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """List grants for a specific workspace or all grants owned/administered by the caller."""
    ws_param = workspace_id or workspaceId
    if ws_param:
        return await list_grants(ws_param, request=request, user=user)
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(AccessGrantRow)
                .where(AccessGrantRow.owner_id == user.uid)
                .order_by(AccessGrantRow.created_at.desc())
            )
        ).scalars().all()
        links = (
            await session.execute(
                select(ShareLinkRow)
                .where(ShareLinkRow.owner_id == user.uid, ShareLinkRow.revoked.is_(False))
                .order_by(ShareLinkRow.created_at.desc())
            )
        ).scalars().all()
        return {
            "grants": [_serialize_grant(g) for g in rows],
            "shareLinks": [_serialize_share_link(s) for s in links],
        }


@router.get("/workspaces/{workspace_id}/grants")
async def list_grants(
    workspace_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, _ = await require_workspace_admin_access(session, ws_id, user.uid)
        folder_ids, doc_ids = await _workspace_target_ids(session, ws)
        valid_targets = {ws_id} | folder_ids | doc_ids

        rows = (
            await session.execute(
                select(AccessGrantRow).where(
                    AccessGrantRow.owner_id == ws.owner_id,
                    AccessGrantRow.target_id.in_(valid_targets),
                )
            )
        ).scalars().all()
        gates = (
            await session.execute(
                select(CompiledMemberGateRow).where(CompiledMemberGateRow.workspace_id == ws_id)
            )
        ).scalars().all()
        share_links = (
            await session.execute(
                select(ShareLinkRow).where(
                    ShareLinkRow.workspace_id == ws_id,
                    ShareLinkRow.revoked.is_(False),
                )
            )
        ).scalars().all()
        return {
            "grants": [_serialize_grant(g) for g in rows],
            "compiledGates": [
                {
                    "id": gate.id,
                    "memberUid": gate.member_uid,
                    "role": gate.role,
                    "allowedFolderIds": gate.allowed_folder_ids,
                    "deniedFolderIds": gate.denied_folder_ids,
                    "allowedDocumentIds": list(getattr(gate, "allowed_document_ids", None) or []),
                    "deniedDocumentIds": gate.denied_document_ids,
                    "expiresAt": gate.expires_at.isoformat() if gate.expires_at else None,
                }
                for gate in gates
            ],
            "shareLinks": [_serialize_share_link(s) for s in share_links],
        }


@router.post("/grants", status_code=201)
async def create_grant(
    body: CreateGrantBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")

    target_id = validate_safe_id(body.target_id, "target_id")
    resolved_uid = validate_safe_id(body.member_uid, "member_uid") if body.member_uid else None
    clean_email = body.member_email.strip().lower() if body.member_email else None

    if resolved_uid is None and clean_email:
        async with pool.session_factory() as lookup_sess:
            async with lookup_sess.begin():
                found = (
                    await lookup_sess.execute(
                        text("SELECT uid, email FROM lookup_user_by_email(:email)"),
                        {"email": clean_email},
                    )
                ).mappings().first()
                if found is not None:
                    resolved_uid = str(found["uid"])

    if not resolved_uid:
        raise HTTPException(
            status_code=404,
            detail="کاربر مورد نظر با این ایمیل در سامانه ثبت نشده است.",
        )

    async with tenant_session(pool.session_factory, user.uid) as session:
        owner_id = user.uid
        ws_id: str | None = None

        if body.target_type == "global_library":
            if resolved_uid == user.uid:
                raise HTTPException(status_code=400, detail="نمی‌توانید برای خودتان مجوز دسترسی ثبت کنید.")
        else:
            if not body.workspace_id:
                raise HTTPException(status_code=400, detail="شناسه فضای کاری الزامی است.")
            ws_id = validate_safe_id(body.workspace_id, "workspace_id")
            ws, caller_role = await require_workspace_admin_access(session, ws_id, user.uid)
            owner_id = ws.owner_id
            if resolved_uid == owner_id:
                raise HTTPException(status_code=400, detail="امکان ثبت مجوز برای مالک فضای کاری وجود ندارد.")
            if caller_role == "admin" and body.role == "admin":
                raise HTTPException(status_code=403, detail="تنها مالک فضا می‌تواند نقش مدیر (Admin) اعطا کند.")

            folder_ids, doc_ids = await _workspace_target_ids(session, ws)
            if body.target_type == "workspace" and target_id != ws_id:
                raise HTTPException(status_code=400, detail="شناسه هدف باید برابر شناسه فضای کاری باشد.")
            if body.target_type == "folder" and target_id not in folder_ids:
                raise HTTPException(status_code=404, detail="پوشه هدف در این فضای کاری یافت نشد.")
            if body.target_type == "document" and target_id not in doc_ids:
                raise HTTPException(status_code=404, detail="سند هدف در این فضای کاری یافت نشد.")

        expires_at = (
            datetime.now(timezone.utc) + timedelta(hours=body.expires_in_hours)
            if body.expires_in_hours and body.expires_in_hours > 0
            else None
        )
        row = AccessGrantRow(
            id=f"grt_{uuid.uuid4().hex[:16]}",
            owner_id=owner_id,
            workspace_id=ws_id,
            target_type=body.target_type,
            target_id=target_id,
            member_uid=resolved_uid,
            member_email=sanitize_bounded_text(clean_email or "", 320) or None,
            invited_by_uid=user.uid,
            role=body.role,
            effect=body.effect,
            status=body.status,
            wrapped_shared_dek=body.wrapped_shared_dek,
            expires_at=expires_at,
        )
        session.add(row)
        await session.flush()

        if ws_id is not None and body.status == "accepted":
            await _recompile_member_gate(
                session, owner_id=owner_id, workspace_id=ws_id, member_uid=resolved_uid
            )
        return {"grantId": row.id, "grant": _serialize_grant(row), "compiled": body.status == "accepted"}


@router.delete("/workspaces/{workspace_id}/grants/{grant_id}")
async def revoke_grant(
    workspace_id: str,
    grant_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Revoke an access grant belonging to workspace_id and immediately recompile the member's RBAC gate."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(workspace_id, "workspace_id")
    gid = validate_safe_id(grant_id, "grant_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, _ = await require_workspace_admin_access(session, ws_id, user.uid)
        grant = await session.get(AccessGrantRow, gid)
        if grant is None or grant.owner_id != ws.owner_id:
            raise HTTPException(status_code=404, detail="مجوز دسترسی یافت نشد.")
        folder_ids, doc_ids = await _workspace_target_ids(session, ws)
        belongs_to_ws = (
            grant.workspace_id == ws_id
            or (grant.target_type == "workspace" and grant.target_id == ws_id)
            or (grant.target_type == "folder" and grant.target_id in folder_ids)
            or (grant.target_type == "document" and grant.target_id in doc_ids)
        )
        if not belongs_to_ws:
            raise HTTPException(status_code=404, detail="این مجوز متعلق به فضای کاری مشخص‌شده نیست.")

        member_uid = grant.member_uid
        await session.delete(grant)
        await session.flush()
        if member_uid:
            await _recompile_member_gate(
                session, owner_id=ws.owner_id, workspace_id=ws_id, member_uid=member_uid
            )
        return {"revoked": True, "grantId": gid}


@router.patch("/grants/{grant_id}")
async def update_grant(
    grant_id: str,
    body: UpdateGrantBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    gid = validate_safe_id(grant_id, "grant_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        grant = await session.get(AccessGrantRow, gid)
        if grant is None:
            raise HTTPException(status_code=404, detail="مجوز دسترسی یافت نشد.")
        if grant.workspace_id:
            _, caller_role = await require_workspace_admin_access(session, grant.workspace_id, user.uid)
            if caller_role == "admin" and body.role == "admin":
                raise HTTPException(status_code=403, detail="تنها مالک فضا می‌تواند نقش مدیر (Admin) اعطا کند.")
        elif grant.owner_id != user.uid:
            raise HTTPException(status_code=403, detail="دسترسی مجاز نیست.")

        if body.role is not None:
            grant.role = body.role
        if body.effect is not None:
            grant.effect = body.effect
        if body.status is not None:
            grant.status = body.status
        if body.expires_in_hours is not None:
            grant.expires_at = (
                datetime.now(timezone.utc) + timedelta(hours=body.expires_in_hours)
                if body.expires_in_hours > 0
                else None
            )
        await session.flush()
        if grant.workspace_id and grant.member_uid:
            await _recompile_member_gate(
                session,
                owner_id=grant.owner_id,
                workspace_id=grant.workspace_id,
                member_uid=grant.member_uid,
            )
        return {"grant": _serialize_grant(grant)}


@router.delete("/grants/{grant_id}")
async def delete_grant_by_id(
    grant_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    gid = validate_safe_id(grant_id, "grant_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        grant = await session.get(AccessGrantRow, gid)
        if grant is None:
            raise HTTPException(status_code=404, detail="مجوز دسترسی یافت نشد.")
        if grant.workspace_id:
            await require_workspace_admin_access(session, grant.workspace_id, user.uid)
        elif grant.owner_id != user.uid:
            raise HTTPException(status_code=403, detail="دسترسی مجاز نیست.")

        ws_id = grant.workspace_id
        owner_id = grant.owner_id
        member_uid = grant.member_uid
        await session.delete(grant)
        await session.flush()
        if ws_id and member_uid:
            await _recompile_member_gate(
                session, owner_id=owner_id, workspace_id=ws_id, member_uid=member_uid
            )
        return {"revoked": True, "grantId": gid}


@router.get("/share-links")
async def list_share_links(
    request: Request,
    workspace_id: str | None = None,
    workspaceId: str | None = None,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_param = workspace_id or workspaceId
    async with tenant_session(pool.session_factory, user.uid) as session:
        stmt = select(ShareLinkRow).where(ShareLinkRow.revoked.is_(False))
        if ws_param:
            ws_id = validate_safe_id(ws_param, "workspace_id")
            await require_workspace_admin_access(session, ws_id, user.uid)
            stmt = stmt.where(ShareLinkRow.workspace_id == ws_id)
        else:
            stmt = stmt.where(ShareLinkRow.owner_id == user.uid)
        rows = (await session.execute(stmt.order_by(ShareLinkRow.created_at.desc()))).scalars().all()
        return {"shareLinks": [_serialize_share_link(s) for s in rows]}


@router.post("/share-links", status_code=201)
async def create_share_link(
    body: CreateShareLinkBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Mint a high-entropy share token, storing ONLY its SHA-256 hash in PostgreSQL."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    if body.max_uses < 1 or body.max_uses > 100:
        raise HTTPException(status_code=400, detail="حداکثر دفعات استفاده باید بین ۱ تا ۱۰۰ باشد.")

    raw_token = secrets.token_urlsafe(32)
    token_hash = _hash_share_token(raw_token)
    link_id = f"lnk_{uuid.uuid4().hex[:16]}"
    password_hash = _hash_share_password(token_hash, body.password)
    expires_at = datetime.now(timezone.utc) + timedelta(hours=max(1, min(720, body.expires_in_hours)))
    target_id = validate_safe_id(body.target_id, "target_id") if body.target_id else ws_id
    target_label = sanitize_bounded_text(body.target_label or "لینک اشتراکی", 240)
    token_preview = f"{raw_token[:8]}…"

    async with tenant_session(pool.session_factory, user.uid) as session:
        ws, _ = await require_workspace_admin_access(session, ws_id, user.uid)
        folder_ids, doc_ids = await _workspace_target_ids(session, ws)
        if body.target_type == "workspace":
            target_id = ws_id
        elif body.target_type == "folder":
            if target_id not in folder_ids:
                raise HTTPException(status_code=404, detail="پوشه هدف برای اشتراک‌گذاری در این فضای کاری یافت نشد.")
        elif body.target_type == "document":
            if target_id not in doc_ids:
                raise HTTPException(status_code=404, detail="سند هدف برای اشتراک‌گذاری در این فضای کاری یافت نشد.")
        row = ShareLinkRow(
            token_hash=token_hash,
            id=link_id,
            owner_id=ws.owner_id,
            workspace_id=ws_id,
            target_type=body.target_type,
            target_id=target_id,
            target_label=target_label,
            token_preview=token_preview,
            password_hash=password_hash,
            role=body.role,
            max_uses=body.max_uses,
            used_count=0,
            revoked=False,
            expires_at=expires_at,
        )
        session.add(row)
        await session.flush()
        serialized = _serialize_share_link(row)
    return {
        "id": link_id,
        "token": raw_token,
        "tokenHash": token_hash,
        "workspaceId": ws_id,
        "role": body.role,
        "maxUses": body.max_uses,
        "expiresAt": expires_at.isoformat(),
        "shareLink": serialized,
    }


@router.delete("/share-links/{token_hash}")
async def revoke_share_link(
    token_hash: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Revoke an active share link by its SHA-256 hash or link ID."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    clean_id = validate_safe_id(token_hash, "token_hash")
    async with tenant_session(pool.session_factory, user.uid) as session:
        link = await session.get(ShareLinkRow, clean_id)
        if link is None:
            link = (
                await session.execute(select(ShareLinkRow).where(ShareLinkRow.id == clean_id))
            ).scalars().first()
        if link is None:
            raise HTTPException(status_code=404, detail="لینک اشتراک‌گذاری یافت نشد.")
        await require_workspace_admin_access(session, link.workspace_id, user.uid)
        link.revoked = True
        return {"revoked": True, "id": link.id, "tokenHash": link.token_hash}


@router.post("/share-links/redeem")
async def redeem_share_link(
    body: RedeemShareLinkBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Atomically redeem a share token via SECURITY DEFINER function safe under FORCE RLS."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")

    token_hash = _hash_share_token(body.token.strip())
    password_hash = _hash_share_password(token_hash, body.password)
    now = datetime.now(timezone.utc)

    async with pool.session_factory() as session:
        async with session.begin():
            try:
                row = (
                    await session.execute(
                        text(
                            "SELECT owner_id, workspace_id, target_type, target_id, role, already_member "
                            "FROM redeem_share_link_atomic(:hash, :now, :caller_uid, :pw_hash)"
                        ),
                        {
                            "hash": token_hash,
                            "now": now,
                            "caller_uid": user.uid,
                            "pw_hash": password_hash,
                        },
                    )
                ).mappings().first()
            except Exception as exc:
                if "INVALID_SHARE_PASSWORD" in str(exc):
                    raise HTTPException(status_code=403, detail="رمز عبور لینک اشتراک‌گذاری نادرست است.") from exc
                raise

            if row is None:
                raise HTTPException(
                    status_code=410,
                    detail="لینک اشتراک‌گذاری نامعتبر، منقضی یا قبلاً استفاده شده است.",
                )

            owner_id = str(row["owner_id"])
            ws_id = str(row["workspace_id"])
            target_type = str(row.get("target_type") or "workspace")
            target_id = str(row.get("target_id") or ws_id)
            role = str(row["role"])
            already_member = bool(row["already_member"])

            if not already_member:
                await session.execute(
                    text("SELECT set_config('app.current_uid', :uid, true)"),
                    {"uid": owner_id},
                )
                existing_target_grants = (
                    await session.execute(
                        select(AccessGrantRow).where(
                            AccessGrantRow.owner_id == owner_id,
                            AccessGrantRow.workspace_id == ws_id,
                            AccessGrantRow.target_type == target_type,
                            AccessGrantRow.target_id == target_id,
                            AccessGrantRow.member_uid == user.uid,
                            AccessGrantRow.effect == "allow",
                        )
                    )
                ).scalars().all()
                upgraded_existing = False
                for existing in existing_target_grants:
                    existing.status = "accepted"
                    if _ROLE_RANK.get(role, 0) > _ROLE_RANK.get(existing.role, 0):
                        existing.role = role
                        existing.expires_at = None
                    upgraded_existing = True
                if not upgraded_existing:
                    session.add(
                        AccessGrantRow(
                            id=f"grt_{uuid.uuid4().hex[:16]}",
                            owner_id=owner_id,
                            workspace_id=ws_id,
                            target_type=target_type,
                            target_id=target_id,
                            member_uid=user.uid,
                            member_email=user.email,
                            invited_by_uid=owner_id,
                            role=role,
                            effect="allow",
                            status="accepted",
                        )
                    )
                await session.flush()
                gate = await _recompile_member_gate(
                    session, owner_id=owner_id, workspace_id=ws_id, member_uid=user.uid
                )
                if gate is not None:
                    role = gate.role

    return {
        "redeemed": True,
        "workspaceId": ws_id,
        "targetType": target_type,
        "targetId": target_id,
        "role": role,
        "alreadyMember": already_member,
    }
