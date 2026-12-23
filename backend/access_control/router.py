"""Invitations, access rules, share links and their redemption."""

from __future__ import annotations

import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import func, or_, select, text

from access_control.gate_compiler import (
    acting_as_owner,
    recompile_all_workspace_gates,
    recompile_member_gate,
)
from access_control.workspace_guard import (
    assert_document_access,
    assert_folder_access,
    effective_role,
    reaches_what_is_closed,
    require_workspace_admin_access,
)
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

__all__ = ["recompile_all_workspace_gates", "router"]

router = APIRouter(prefix="/access", tags=["access-control"])

_MAX_GRANT_HOURS = 10 * 365 * 24


class CreateGrantBody(ApiModel):
    workspace_id: str
    target_type: Literal["workspace", "folder", "document"]
    target_id: str
    member_email: str
    role: Literal["viewer", "editor", "admin"] = "viewer"
    effect: Literal["allow", "deny"] = "allow"
    expires_in_hours: int | None = Field(default=None, ge=1, le=_MAX_GRANT_HOURS)


class CreateShareLinkBody(ApiModel):
    workspace_id: str
    target_type: Literal["workspace", "folder", "document"] = "workspace"
    target_id: str | None = None
    target_label: str | None = None
    role: Literal["viewer", "editor"] = "viewer"
    max_uses: int = Field(default=1, ge=1, le=100)
    expires_in_hours: int = Field(default=72, ge=1, le=720)
    password: str | None = None


class UpdateGrantBody(ApiModel):
    role: Literal["viewer", "editor", "admin"] | None = None
    effect: Literal["allow", "deny"] | None = None
    # 0 removes the end date.
    expires_in_hours: int | None = Field(default=None, ge=0, le=_MAX_GRANT_HOURS)


class RedeemShareLinkBody(ApiModel):
    token: str
    password: str | None = None


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool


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


async def _serialize_grants(session: Any, grants: list[AccessGrantRow]) -> list[dict[str, Any]]:
    """Add the names of people and targets, which the caller often has no right to read directly."""
    if not grants:
        return []
    names = {
        str(r["grant_id"]): r
        for r in (
            await session.execute(
                text("SELECT * FROM describe_access_grants(CAST(:ids AS text[]))"), {"ids": [g.id for g in grants]}
            )
        ).mappings()
    }
    return [
        {
            "id": g.id,
            "ownerId": g.owner_id,
            "ownerName": (names.get(g.id) or {}).get("owner_name") or "",
            "ownerEmail": (names.get(g.id) or {}).get("owner_email") or "",
            "workspaceId": g.workspace_id,
            "workspaceName": (names.get(g.id) or {}).get("workspace_name") or "",
            "targetType": g.target_type,
            "targetId": g.target_id,
            "targetLabel": (names.get(g.id) or {}).get("target_label") or "",
            "memberUid": g.member_uid,
            "memberEmail": (names.get(g.id) or {}).get("member_email") or g.member_email or "",
            "memberName": (names.get(g.id) or {}).get("member_name") or "",
            "invitedByUid": g.invited_by_uid,
            "role": g.role,
            "effect": g.effect,
            "status": g.status,
            "expiresAt": g.expires_at.isoformat() if g.expires_at else None,
            "createdAt": g.created_at.isoformat() if g.created_at else None,
        }
        for g in grants
    ]


async def _serialize_grant(session: Any, grant: AccessGrantRow) -> dict[str, Any]:
    return (await _serialize_grants(session, [grant]))[0]


async def _assert_target(
    session: Any,
    ws: WorkspaceRow,
    role: str,
    gate: CompiledMemberGateRow | None,
    target_type: str,
    target_id: str,
    *,
    giving: bool = True,
) -> None:
    """The target must exist in this workspace, and an admin cannot give away what is closed to them."""
    if giving and await reaches_what_is_closed(session, ws, gate, target_type, target_id):
        # Whoever receives this would open the closed part, and could show it to the admin.
        raise HTTPException(
            status_code=403,
            detail="بخشی از این هدف برای شما بسته است؛ تنها مالک فضا می‌تواند آن را به اشتراک بگذارد.",
        )
    if target_type == "workspace":
        if target_id != ws.id:
            raise HTTPException(status_code=400, detail="شناسه هدف باید برابر شناسه فضای کاری باشد.")
        return
    folders = list(ws.folders or [])
    if target_type == "folder":
        if target_id not in {str(f.get("id")) for f in folders if isinstance(f, dict)}:
            raise HTTPException(status_code=404, detail="پوشه هدف در این فضای کاری یافت نشد.")
        assert_folder_access(role, gate, folders, target_id)
        return
    doc = await session.get(DocumentRow, target_id)
    if doc is None or doc.container_type != "workspace" or doc.container_id != ws.id:
        raise HTTPException(status_code=404, detail="سند هدف در این فضای کاری یافت نشد.")
    assert_document_access(role, gate, document_id=doc.id, folder_id=doc.folder_id, folders=folders)


def _assert_may_manage(
    role: str, caller_uid: str, *, member_uid: str | None, grant_role: str, member_is_admin: bool = False
) -> None:
    """An admin manages people below admin; only the owner makes, changes or removes admins or their rules."""
    if role == "owner":
        return
    if member_uid == caller_uid:
        raise HTTPException(status_code=403, detail="نمی‌توانید دسترسی خودتان را تغییر دهید.")
    if grant_role == "admin" or member_is_admin:
        raise HTTPException(status_code=403, detail="تنها مالک فضا می‌تواند نقش مدیر را بدهد، تغییر دهد یا لغو کند.")


async def _is_admin(session: Any, workspace_id: str, member_uid: str | None) -> bool:
    """True when the person holds, or was offered, the admin role anywhere in this workspace."""
    if not member_uid:
        return False
    return (
        await session.scalar(
            select(AccessGrantRow.id)
            .where(
                AccessGrantRow.workspace_id == workspace_id,
                AccessGrantRow.member_uid == member_uid,
                AccessGrantRow.role == "admin",
                AccessGrantRow.effect == "allow",
            )
            .limit(1)
        )
    ) is not None


def _within_term(gate: CompiledMemberGateRow | None, expires_at: datetime | None) -> datetime | None:
    """Access given by a temporary admin ends no later than their own."""
    limit = gate.expires_at if gate is not None else None
    if limit is None:
        return expires_at
    return limit if expires_at is None else min(expires_at, limit)


def _hours_from_now(hours: int | None) -> datetime | None:
    return datetime.now(timezone.utc) + timedelta(hours=hours) if hours else None


async def _is_member(session: Any, workspace_id: str, member_uid: str) -> bool:
    """True when this person already accepted an invitation to the workspace that is still valid."""
    return (
        await session.execute(
            select(AccessGrantRow.id)
            .where(
                AccessGrantRow.workspace_id == workspace_id,
                AccessGrantRow.member_uid == member_uid,
                AccessGrantRow.effect == "allow",
                AccessGrantRow.status == "accepted",
                or_(AccessGrantRow.expires_at.is_(None), AccessGrantRow.expires_at > func.now()),
            )
            .limit(1)
        )
    ).first() is not None


async def _audit(
    session: Any, ws: WorkspaceRow, user: AuthenticatedUser, action: str, details: dict[str, Any], severity: str = "info"
) -> None:
    async with acting_as_owner(session, ws.owner_id):
        await append_hash_chained_audit(
            session,
            owner_id=ws.owner_id,
            actor_uid=user.uid,
            workspace_id=ws.id,
            action=action,
            severity=severity,
            details=details,
        )


@router.get("/grants/incoming")
async def list_incoming_grants(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """List pending and accepted invitations; a rule that closes something to the member is not one."""
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(AccessGrantRow)
                .where(
                    AccessGrantRow.member_uid == user.uid,
                    AccessGrantRow.workspace_id.is_not(None),
                    AccessGrantRow.effect == "allow",
                    AccessGrantRow.status.in_(("pending", "accepted")),
                )
                .order_by(AccessGrantRow.created_at.desc())
            )
        ).scalars().all()
        return {"grants": await _serialize_grants(session, list(rows))}


async def _respond_to_invitation(request: Request, user: AuthenticatedUser, grant_id: str, decision: str) -> dict[str, Any]:
    gid = validate_safe_id(grant_id, "grant_id")
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        try:
            res = (
                await session.execute(
                    text("SELECT owner_id, workspace_id, role FROM respond_to_access_grant(:gid, :uid, :email, :decision)"),
                    {"gid": gid, "uid": user.uid, "email": user.email or "", "decision": decision},
                )
            ).mappings().first()
        except Exception as exc:
            if "GRANT_EXPIRED" in str(exc):
                raise HTTPException(status_code=410, detail="مهلت این دعوت‌نامه به پایان رسیده است.") from exc
            raise
        if res is None or res["workspace_id"] is None:
            raise HTTPException(status_code=404, detail="دعوت‌نامه یافت نشد.")

        async with acting_as_owner(session, str(res["owner_id"])):
            ws = await session.get(WorkspaceRow, str(res["workspace_id"]))
            await recompile_member_gate(session, ws=ws, member_uid=user.uid)
            await _audit(session, ws, user, f"access.grant.{decision}", {"grantId": gid, "role": str(res["role"])})
        return {"grant": await _serialize_grant(session, await session.get(AccessGrantRow, gid))}


@router.post("/grants/{grant_id}/accept")
async def accept_incoming_grant(
    grant_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Accept a pending invitation. Only the invited person can."""
    return await _respond_to_invitation(request, user, grant_id, "accepted")


@router.post("/grants/{grant_id}/decline")
async def decline_incoming_grant(
    grant_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Decline a pending invitation or leave a shared workspace."""
    return await _respond_to_invitation(request, user, grant_id, "declined")


@router.get("/grants")
async def list_all_grants(
    request: Request,
    workspace_id: str | None = None,
    workspaceId: str | None = None,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """List the rules of one workspace, or of every workspace the caller owns or administers."""
    ws_param = workspace_id or workspaceId
    if ws_param:
        return await _workspace_grants(request, user, validate_safe_id(ws_param, "workspace_id"))
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        # Row-level security limits both lists to workspaces the caller owns or administers.
        rows = (
            await session.execute(
                select(AccessGrantRow)
                .where(AccessGrantRow.workspace_id.is_not(None), AccessGrantRow.member_uid.is_distinct_from(user.uid))
                .order_by(AccessGrantRow.created_at.desc())
            )
        ).scalars().all()
        links = (
            await session.execute(
                select(ShareLinkRow).where(ShareLinkRow.revoked.is_(False)).order_by(ShareLinkRow.created_at.desc())
            )
        ).scalars().all()
        return {
            "grants": await _serialize_grants(session, list(rows)),
            "shareLinks": [_serialize_share_link(s) for s in links],
        }


async def _workspace_grants(request: Request, user: AuthenticatedUser, ws_id: str) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        await require_workspace_admin_access(session, ws_id, user.uid)
        rows = (
            await session.execute(
                select(AccessGrantRow)
                .where(AccessGrantRow.workspace_id == ws_id)
                .order_by(AccessGrantRow.created_at.desc())
            )
        ).scalars().all()
        links = (
            await session.execute(
                select(ShareLinkRow).where(ShareLinkRow.workspace_id == ws_id, ShareLinkRow.revoked.is_(False))
            )
        ).scalars().all()
        return {
            "grants": await _serialize_grants(session, list(rows)),
            "shareLinks": [_serialize_share_link(s) for s in links],
        }


@router.post("/grants", status_code=201)
async def create_grant(
    body: CreateGrantBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Invite a registered person, or change the rule they already have on the same target."""
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    target_id = validate_safe_id(body.target_id, "target_id")
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        ws, caller_role, gate = await require_workspace_admin_access(session, ws_id, user.uid)
        found = (
            await session.execute(
                text("SELECT uid, email FROM lookup_user_by_email(:email)"), {"email": body.member_email.strip()}
            )
        ).mappings().first()
        if found is None:
            raise HTTPException(status_code=404, detail="کاربر مورد نظر با این ایمیل در سامانه ثبت نشده است.")
        member_uid = str(found["uid"])
        if member_uid == ws.owner_id:
            raise HTTPException(status_code=400, detail="امکان ثبت مجوز برای مالک فضای کاری وجود ندارد.")
        _assert_may_manage(
            caller_role,
            user.uid,
            member_uid=member_uid,
            grant_role=body.role,
            member_is_admin=await _is_admin(session, ws_id, member_uid),
        )
        await _assert_target(
            session, ws, caller_role, gate, body.target_type, target_id, giving=body.effect == "allow"
        )

        row = (
            await session.execute(
                select(AccessGrantRow)
                .where(
                    AccessGrantRow.workspace_id == ws_id,
                    AccessGrantRow.target_type == body.target_type,
                    AccessGrantRow.target_id == target_id,
                    AccessGrantRow.member_uid == member_uid,
                )
                .order_by(AccessGrantRow.created_at)
                .limit(1)
            )
        ).scalars().first()
        # A new workspace needs the person's consent. A rule that closes something, or one inside a workspace
        # they already joined, does not.
        accepted = body.effect == "deny" or await _is_member(session, ws_id, member_uid)
        if row is None:
            row = AccessGrantRow(
                id=f"grt_{uuid.uuid4().hex[:16]}",
                owner_id=ws.owner_id,
                workspace_id=ws_id,
                target_type=body.target_type,
                target_id=target_id,
                member_uid=member_uid,
                member_email=str(found["email"]),
            )
            session.add(row)
        else:
            _assert_may_manage(caller_role, user.uid, member_uid=member_uid, grant_role=row.role)
        row.invited_by_uid = user.uid
        row.role = body.role
        row.effect = body.effect
        row.status = "accepted" if accepted else "pending"
        row.expires_at = _within_term(gate, _hours_from_now(body.expires_in_hours))
        await session.flush()
        if accepted:
            await recompile_member_gate(session, ws=ws, member_uid=member_uid)
        await _audit(
            session,
            ws,
            user,
            "access.grant.created",
            {
                "grantId": row.id,
                "memberUid": member_uid,
                "targetType": row.target_type,
                "targetId": row.target_id,
                "role": row.role,
                "effect": row.effect,
            },
        )
        return {"grant": await _serialize_grant(session, row)}


async def _managed_grant(session: Any, grant_id: str, user: AuthenticatedUser) -> tuple[AccessGrantRow, Any, str, Any]:
    """Load a grant together with the caller's right to manage it."""
    grant = await session.get(AccessGrantRow, validate_safe_id(grant_id, "grant_id"))
    if grant is None or grant.workspace_id is None:
        raise HTTPException(status_code=404, detail="مجوز دسترسی یافت نشد.")
    ws, role, gate = await require_workspace_admin_access(session, grant.workspace_id, user.uid)
    _assert_may_manage(
        role,
        user.uid,
        member_uid=grant.member_uid,
        grant_role=grant.role,
        member_is_admin=await _is_admin(session, ws.id, grant.member_uid),
    )
    return grant, ws, role, gate


@router.patch("/grants/{grant_id}")
async def update_grant(
    grant_id: str,
    body: UpdateGrantBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        grant, ws, role, gate = await _managed_grant(session, grant_id, user)
        await _assert_target(
            session, ws, role, gate, grant.target_type, grant.target_id, giving=(body.effect or grant.effect) == "allow"
        )
        if body.role is not None:
            _assert_may_manage(role, user.uid, member_uid=grant.member_uid, grant_role=body.role)
            grant.role = body.role
        if body.effect is not None and body.effect != grant.effect:
            joined = await _is_member(session, ws.id, str(grant.member_uid))
            grant.effect = body.effect
            grant.status = "accepted" if body.effect == "deny" or joined else "pending"
        if body.expires_in_hours is not None:
            grant.expires_at = _hours_from_now(body.expires_in_hours)
        if grant.expires_at != _within_term(gate, grant.expires_at):
            raise HTTPException(
                status_code=403, detail="دسترسی شما موقت است و نمی‌توانید مجوزی را تغییر دهید که پس از آن ادامه دارد."
            )
        await session.flush()
        if grant.member_uid:
            await recompile_member_gate(session, ws=ws, member_uid=grant.member_uid)
        await _audit(
            session,
            ws,
            user,
            "access.grant.updated",
            {"grantId": grant.id, "memberUid": grant.member_uid, "role": grant.role, "effect": grant.effect},
        )
        return {"grant": await _serialize_grant(session, grant)}


@router.delete("/grants/{grant_id}")
async def delete_grant_by_id(
    grant_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Remove a rule and rebuild the member's gate in the same transaction."""
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        grant, ws, _, _ = await _managed_grant(session, grant_id, user)
        gid, member_uid = grant.id, grant.member_uid
        await session.delete(grant)
        await session.flush()
        if member_uid:
            await recompile_member_gate(session, ws=ws, member_uid=member_uid)
        await _audit(session, ws, user, "access.grant.revoked", {"grantId": gid, "memberUid": member_uid}, "warning")
        return {"revoked": True, "grantId": gid}


@router.get("/share-links")
async def list_share_links(
    request: Request,
    workspace_id: str | None = None,
    workspaceId: str | None = None,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    ws_param = workspace_id or workspaceId
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        stmt = select(ShareLinkRow).where(ShareLinkRow.revoked.is_(False))
        if ws_param:
            ws_id = validate_safe_id(ws_param, "workspace_id")
            await require_workspace_admin_access(session, ws_id, user.uid)
            stmt = stmt.where(ShareLinkRow.workspace_id == ws_id)
        rows = (await session.execute(stmt.order_by(ShareLinkRow.created_at.desc()))).scalars().all()
        return {"shareLinks": [_serialize_share_link(s) for s in rows]}


@router.post("/share-links", status_code=201)
async def create_share_link(
    body: CreateShareLinkBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Mint a high-entropy share token, storing only its SHA-256 hash in PostgreSQL."""
    ws_id = validate_safe_id(body.workspace_id, "workspace_id")
    raw_token = secrets.token_urlsafe(32)
    token_hash = _hash_share_token(raw_token)
    target_id = validate_safe_id(body.target_id, "target_id") if body.target_id else ws_id
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        ws, role, gate = await require_workspace_admin_access(session, ws_id, user.uid)
        await _assert_target(session, ws, role, gate, body.target_type, target_id)
        row = ShareLinkRow(
            token_hash=token_hash,
            id=f"lnk_{uuid.uuid4().hex[:16]}",
            owner_id=ws.owner_id,
            workspace_id=ws_id,
            target_type=body.target_type,
            target_id=target_id,
            target_label=sanitize_bounded_text(body.target_label or "لینک اشتراکی", 240),
            token_preview=f"{raw_token[:8]}…",
            password_hash=_hash_share_password(token_hash, body.password),
            role=body.role,
            max_uses=body.max_uses,
            expires_at=_within_term(gate, _hours_from_now(body.expires_in_hours)),
            grant_expires_at=_within_term(gate, None),
        )
        session.add(row)
        await session.flush()
        await _audit(
            session,
            ws,
            user,
            "access.link.created",
            {"linkId": row.id, "targetType": row.target_type, "targetId": row.target_id, "role": row.role},
        )
        return {"token": raw_token, "shareLink": _serialize_share_link(row)}


@router.delete("/share-links/{token_hash}")
async def revoke_share_link(
    token_hash: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Revoke an active share link by its SHA-256 hash or link ID."""
    clean_id = validate_safe_id(token_hash, "token_hash")
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        link = (
            await session.execute(
                select(ShareLinkRow).where(or_(ShareLinkRow.token_hash == clean_id, ShareLinkRow.id == clean_id))
            )
        ).scalars().first()
        if link is None:
            raise HTTPException(status_code=404, detail="لینک اشتراک‌گذاری یافت نشد.")
        ws, _, _ = await require_workspace_admin_access(session, link.workspace_id, user.uid)
        link.revoked = True
        await session.flush()
        await _audit(session, ws, user, "access.link.revoked", {"linkId": link.id}, "warning")
        return {"revoked": True, "shareLink": _serialize_share_link(link)}


@router.post("/share-links/redeem")
async def redeem_share_link(
    body: RedeemShareLinkBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Atomically redeem a share token via SECURITY DEFINER function safe under FORCE RLS."""
    token_hash = _hash_share_token(body.token.strip())
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        try:
            link = (
                await session.execute(
                    text("SELECT * FROM redeem_share_link_atomic(:hash, now(), :caller_uid, :pw_hash)"),
                    {
                        "hash": token_hash,
                        "caller_uid": user.uid,
                        "pw_hash": _hash_share_password(token_hash, body.password),
                    },
                )
            ).mappings().first()
        except Exception as exc:
            if "INVALID_SHARE_PASSWORD" in str(exc):
                raise HTTPException(
                    status_code=403, detail="INVALID_SHARE_PASSWORD: رمز عبور لینک اشتراک‌گذاری لازم یا نادرست است."
                ) from exc
            raise
        if link is None:
            raise HTTPException(
                status_code=410, detail="لینک اشتراک‌گذاری نامعتبر، منقضی یا قبلاً استفاده شده است."
            )

        ws_id, target_type, target_id = str(link["workspace_id"]), str(link["target_type"]), str(link["target_id"])
        role = str(link["role"])
        async with acting_as_owner(session, str(link["owner_id"])):
            grant = (
                await session.execute(
                    select(AccessGrantRow)
                    .where(
                        AccessGrantRow.workspace_id == ws_id,
                        AccessGrantRow.member_uid == user.uid,
                        AccessGrantRow.effect == "allow",
                        or_(
                            (AccessGrantRow.target_type == target_type) & (AccessGrantRow.target_id == target_id),
                            # An existing member may hold the same access on the whole workspace instead.
                            (AccessGrantRow.target_type == "workspace") & (AccessGrantRow.status == "accepted")
                            if link["already_member"]
                            else False,
                        ),
                    )
                    .order_by((AccessGrantRow.target_type == target_type).desc())
                    .limit(1)
                )
            ).scalars().first()
            if not link["already_member"]:
                ws = await session.get(WorkspaceRow, ws_id)
                if grant is None:
                    grant = AccessGrantRow(
                        id=f"grt_{uuid.uuid4().hex[:16]}",
                        owner_id=ws.owner_id,
                        workspace_id=ws_id,
                        target_type=target_type,
                        target_id=target_id,
                        member_uid=user.uid,
                        member_email=user.email,
                        invited_by_uid=ws.owner_id,
                    )
                    session.add(grant)
                grant.role = role
                grant.status = "accepted"
                grant.expires_at = link["grant_expires_at"]
                await session.flush()
                gate = await recompile_member_gate(session, ws=ws, member_uid=user.uid)
                folder_id = target_id if target_type == "folder" else None
                document_id = target_id if target_type == "document" else None
                if gate is None or target_id in {*gate.denied_folder_ids, *gate.denied_document_ids}:
                    raise HTTPException(status_code=403, detail="مالک، دسترسی شما به این مورد را بسته است.")
                role = effective_role(gate, folder_id=folder_id, document_id=document_id)
                await _audit(
                    session,
                    ws,
                    user,
                    "access.link.redeemed",
                    {"grantId": grant.id, "targetType": target_type, "targetId": target_id, "role": role},
                )
        return {
            "redeemed": True,
            "workspaceId": ws_id,
            "targetType": target_type,
            "targetId": target_id,
            "role": role,
            "alreadyMember": bool(link["already_member"]),
            "grant": await _serialize_grant(session, grant) if grant is not None else None,
        }
