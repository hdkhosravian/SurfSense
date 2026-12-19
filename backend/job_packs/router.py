"""Real Job Packs engine: PostgreSQL persistence, safe ZIP installation (zip-bomb & path-traversal guarded), and ZIP export."""

from __future__ import annotations

import io
import json
import uuid
import zipfile
from typing import Any, Literal

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from fastapi.responses import Response
from pydantic import Field
from sqlalchemy import select, text

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import JobPackRow
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text, validate_safe_id
from vault.router import append_hash_chained_audit

router = APIRouter(prefix="/job-packs", tags=["job-packs"])

_MAX_ZIP_BYTES = 10 * 1024 * 1024
_MAX_UNCOMPRESSED_BYTES = 25 * 1024 * 1024
_MAX_ZIP_FILES = 64

_DEFAULT_PACKS: tuple[dict[str, Any], ...] = (
    {
        "name": "بسته حاکمیت شرکتی، هیئت‌مدیره و منابع انسانی (HR)",
        "description": "پایش جامع مصوبات هیئت‌مدیره، کمیته حسابرسی، معاملات با اشخاص وابسته، تعارض منافع و انطباق آیین‌نامه‌های HR و قانون کار.",
        "version": "2.1.0",
        "scope": "all",
        "enabled": True,
        "manifest": {
            "domainKey": "corporate_governance",
            "domains": ["corporate_governance", "financial", "management"],
            "rules": [
                "بررسی حد نصاب جلسات هیئت‌مدیره، مصوبات کمیته‌های تخصصی و تعارض منافع مدیران.",
                "تطبیق قراردادهای پرسنلی، اضافه‌کاری، سنوات و آیین‌نامه انضباطی با قانون کار و مقررات HR.",
                "شناسایی معاملات با اشخاص وابسته (ماده ۱۲۹ لایحه قانونی) و کنترل‌های داخلی مالی.",
            ],
            "prompts": ["تحلیل را با تفکیک ابعاد مالی، حسابداری، منابع انسانی و انطباق حقوقی ارائه کن."],
        },
    },
    {
        "name": "بسته حسابرسی مالی، صورت‌های مالی و انطباق مالیاتی",
        "description": "الگوی تطبیق ارقام درآمد، بهای تمام‌شده، حاشیه سود، انحراف بودجه، استانداردهای حسابداری و واحدهای پولی ریال/تومان.",
        "version": "2.0.0",
        "scope": "all",
        "enabled": True,
        "manifest": {
            "domainKey": "financial",
            "domains": ["financial", "corporate_governance"],
            "rules": [
                "هم‌واحدسازی دقیق ارقام ریال، میلیون ریال و میلیارد ریال پیش از هر مقایسه دوره‌ای.",
                "ذکر تاریخ شمسی دوره مالی و یادداشت همراه در کنار هر رقم مقایسه‌ای.",
                "کنترل توازن ترازنامه، انحراف بودجه و ذخایر مالیاتی و مطالبات مشکوک‌الوصول.",
            ],
            "prompts": ["محاسبات درصد تغییر و نسبت‌های مالی را با ذکر دقیق صورت و مخرج بنویس."],
        },
    },
    {
        "name": "بسته مدیریت راهبردی، پایش OKR و فرآیندهای SOP",
        "description": "ارزیابی تحقق اهداف OKR/KPI، شناسایی گلوگاه‌های اجرایی، تأخیر پروژه‌ها و انطباق با دستورالعمل‌های عملیاتی.",
        "version": "1.5.0",
        "scope": "all",
        "enabled": True,
        "manifest": {
            "domainKey": "management",
            "domains": ["management", "corporate_governance"],
            "rules": [
                "استخراج دقیق میزان تحقق KPI نسبت به هدف مصوب و نام واحد/مالک مسئول.",
                "برجسته‌سازی گلوگاه‌ها، تأخیرهای بحرانی و ریسک‌های بین‌واحدی با راهکار اجرایی.",
            ],
            "prompts": ["جمع‌بندی را در قالب تصمیم‌های مدیریتی قابل اقدام، مسئول و زمان‌بندی ارائه کن."],
        },
    },
    {
        "name": "بسته مدیریت پرونده بیماران و پایش ایمنی بالینی",
        "description": "مرور ساختاریافته شرح حال، روند آزمایش‌ها (HbA1c، فشار خون، لیپید)، آلرژی‌ها و هشدارهای تداخل دارویی ویژه پزشک.",
        "version": "1.6.0",
        "scope": "all",
        "enabled": True,
        "manifest": {
            "domainKey": "clinical_patient",
            "domains": ["clinical_patient"],
            "rules": [
                "برجسته‌سازی فوری آلرژی‌های دارویی، منع مصرف‌ها و نتایج خارج از بازه مرجع.",
                "استخراج دقیق دوز، بسامد مصرف و تاریخ شروع/قطع داروها در خلاصه SOAP.",
                "درج یادآوری غیرتشخیصی و حفظ کامل محرمانگی داده‌های هویتی بیمار (PHI).",
            ],
            "prompts": ["پاسخ را صرفاً بر اساس پرونده ثبت‌شده و در قالب ساختاریافته بالینی تنظیم کن."],
        },
    },
    {
        "name": "بسته بررسی قراردادهای تجاری و تعهدات حقوقی",
        "description": "پلی‌بوک استاندارد بررسی بندهای فسخ یک‌جانبه، وجه التزام، فورس‌ماژور و محرمانگی.",
        "version": "2.0.0",
        "scope": "redline",
        "enabled": True,
        "manifest": {
            "domainKey": "general",
            "domains": ["general", "corporate_governance"],
            "rules": [
                "بررسی سقف مسئولیت و خسارت (حداکثر معادل مبلغ قرارداد).",
                "رد بندهای فسخ یک‌جانبه بدون اخطار کتبی حداقل ۳۰ روزه.",
                "تعیین دقیق مدت تعهد محرمانگی و مرجع حل اختلاف.",
            ],
            "prompts": ["تاکید بر تعادل تعهدات طرفین و شفافیت جرایم تأخیر."],
        },
    },
    {
        "name": "بسته ممیزی امنیت اطلاعات و چک‌لیست انطباق",
        "description": "الگوی پاسخ‌دهی دقیق به چک‌لیست‌های ISO 27001، کنترل دسترسی، رمزنگاری و حریم خصوصی.",
        "version": "1.4.0",
        "scope": "questionnaire",
        "enabled": True,
        "manifest": {
            "domainKey": "general",
            "domains": ["general", "corporate_governance", "clinical_patient"],
            "rules": [
                "استناد صریح به سیاست کنترل دسترسی و رمزنگاری در حال استراحت و انتقال.",
                "جداسازی پاسخ «بله»، «خیر» و «نیاز به بررسی» با نقل‌قول دقیق از سند.",
            ],
            "prompts": ["در نبود مدرک مستقیم، از حدس‌زدن خودداری کن."],
        },
    },
)


class JobPackManifest(ApiModel):
    name: str = Field(min_length=2, max_length=200)
    description: str = Field(default="", max_length=2000)
    version: str = Field(default="1.0.0", max_length=32)
    scope: Literal["redline", "questionnaire", "research", "all"] = "redline"
    domain_key: str | None = None
    domains: list[str] = Field(default_factory=list, max_length=16)
    rules: list[str] = Field(default_factory=list, max_length=100)
    prompts: list[str] = Field(default_factory=list, max_length=50)


class CreateJobPackBody(ApiModel):
    name: str = Field(min_length=2, max_length=200)
    description: str = Field(default="", max_length=2000)
    version: str = Field(default="1.0.0", max_length=32)
    scope: Literal["redline", "questionnaire", "research", "all"] | None = None
    kind: Literal["redline", "questionnaire", "research", "all"] | None = None
    domain_key: str | None = None
    domains: list[str] = Field(default_factory=list, max_length=16)
    enabled: bool = True
    rules: list[str] = Field(default_factory=list, max_length=100)
    prompts: list[str] = Field(default_factory=list, max_length=50)


class UpdateJobPackBody(ApiModel):
    name: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    scope: Literal["redline", "questionnaire", "research", "all"] | None = None
    kind: Literal["redline", "questionnaire", "research", "all"] | None = None
    domain_key: str | None = None
    domains: list[str] | None = None
    enabled: bool | None = None
    rules: list[str] | None = None
    prompts: list[str] | None = None


def _serialize_pack(row: JobPackRow) -> dict[str, Any]:
    manifest = row.manifest_json if isinstance(row.manifest_json, dict) else {}
    return {
        "id": row.id,
        "name": row.name,
        "description": row.description,
        "version": row.version,
        "scope": row.scope,
        "domainKey": manifest.get("domainKey"),
        "domains": manifest.get("domains") or [],
        "enabled": row.enabled,
        "rules": manifest.get("rules") or [],
        "prompts": manifest.get("prompts") or [],
        "ruleCount": len(manifest.get("rules") or []),
        "hasArchive": bool(row.storage_key),
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


def parse_and_validate_job_pack_zip(raw_bytes: bytes) -> JobPackManifest:
    """Safely parse and validate a Job Pack ZIP archive (guards size, file count, path traversal, and schema)."""
    if not raw_bytes or len(raw_bytes) > _MAX_ZIP_BYTES:
        raise ValueError("حجم فایل بسته کاری باید کمتر از ۱۰ مگابایت باشد.")
    try:
        zf = zipfile.ZipFile(io.BytesIO(raw_bytes))
    except zipfile.BadZipFile as exc:
        raise ValueError("فایل ارسالی یک آرشیو ZIP معتبر نیست.") from exc

    with zf:
        infos = zf.infolist()
        if len(infos) == 0 or len(infos) > _MAX_ZIP_FILES:
            raise ValueError(f"تعداد فایل‌های داخل بسته باید بین ۱ تا {_MAX_ZIP_FILES} باشد.")

        total_uncompressed = 0
        manifest_entry: zipfile.ZipInfo | None = None
        for info in infos:
            norm_name = info.filename.replace("\\", "/")
            if norm_name.startswith("/") or ".." in norm_name.split("/"):
                raise ValueError("مسیر فایل نامعتبر در آرشیو ZIP شناسایی شد.")
            total_uncompressed += max(0, info.file_size)
            if total_uncompressed > _MAX_UNCOMPRESSED_BYTES:
                raise ValueError("حجم بازشده آرشیو از سقف امن ۲۵ مگابایت فراتر رفت.")
            if norm_name.lower().endswith("manifest.json") and manifest_entry is None:
                manifest_entry = info

        if manifest_entry is None:
            raise ValueError("فایل manifest.json در ریشه آرشیو ZIP یافت نشد.")

        try:
            raw_manifest = zf.read(manifest_entry).decode("utf-8")
            parsed = json.loads(raw_manifest)
        except Exception as exc:
            raise ValueError("فایل manifest.json خوانا یا JSON معتبر نیست.") from exc

        if not isinstance(parsed, dict):
            raise ValueError("ساختار manifest.json باید یک آبجکت JSON باشد.")

        return JobPackManifest.model_validate(parsed)


async def _ensure_packs_seeded(session: Any, owner_id: str) -> list[JobPackRow]:
    rows = (
        await session.execute(
            select(JobPackRow)
            .where(JobPackRow.owner_id == owner_id)
            .order_by(JobPackRow.created_at.asc())
        )
    ).scalars().all()
    if rows:
        return list(rows)
    seeded: list[JobPackRow] = []
    for item in _DEFAULT_PACKS:
        row = JobPackRow(
            id=f"jpk_{uuid.uuid4().hex[:14]}",
            owner_id=owner_id,
            name=item["name"],
            description=item["description"],
            version=item["version"],
            scope=item["scope"],
            enabled=item["enabled"],
            manifest_json=item["manifest"],
        )
        session.add(row)
        seeded.append(row)
    await session.flush()
    return seeded


@router.get("")
async def list_job_packs(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = await _ensure_packs_seeded(session, user.uid)
        return {"jobPacks": [_serialize_pack(r) for r in rows]}


@router.post("", status_code=201)
async def create_job_pack(
    body: CreateJobPackBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    resolved_scope = body.scope or body.kind or "redline"
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = JobPackRow(
            id=f"jpk_{uuid.uuid4().hex[:14]}",
            owner_id=user.uid,
            name=sanitize_bounded_text(body.name, 200),
            description=sanitize_bounded_text(body.description, 2000),
            version=sanitize_bounded_text(body.version, 32),
            scope=resolved_scope,
            enabled=body.enabled,
            manifest_json={
                "domainKey": (body.domain_key or "").strip().lower() or None,
                "domains": [str(d).strip().lower() for d in body.domains if str(d).strip()],
                "rules": [sanitize_bounded_text(r, 400) for r in body.rules if r.strip()],
                "prompts": [sanitize_bounded_text(p, 600) for p in body.prompts if p.strip()],
            },
        )
        session.add(row)
        await session.flush()
        all_rows = (
            await session.execute(
                select(JobPackRow)
                .where(JobPackRow.owner_id == user.uid)
                .order_by(JobPackRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "jobPack": _serialize_pack(row),
            "jobPacks": [_serialize_pack(r) for r in all_rows],
        }


@router.post("/install", status_code=201)
async def install_job_pack_zip(
    request: Request,
    file: UploadFile = File(...),
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Validate and install an uploaded Job Pack ZIP archive into BlobStore + PostgreSQL."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    raw_bytes = await file.read(_MAX_ZIP_BYTES + 1)
    if len(raw_bytes) > _MAX_ZIP_BYTES:
        raise HTTPException(status_code=413, detail="حجم فایل ZIP بیش از سقف ۱۰ مگابایت است.")
    try:
        manifest = parse_and_validate_job_pack_zip(raw_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    blob_meta = None
    storage_key: str | None = None
    blob_store = getattr(request.app.state, "blob_store", None)
    if blob_store is not None:
        blob_meta = await blob_store.put_bytes(owner_id=user.uid, data=raw_bytes, mime_type="application/zip")
        storage_key = blob_meta.storage_key

    async with tenant_session(pool.session_factory, user.uid) as session:
        if blob_meta is not None:
            await session.execute(
                text("SELECT pg_advisory_xact_lock(hashtext(:key))"),
                {"key": blob_meta.storage_key},
            )
            await session.execute(
                text(
                    """
                    INSERT INTO storage_blobs (
                        storage_key, owner_id, storage_driver, content_sha256,
                        byte_size, mime_type, is_encrypted_blob, status, orphaned_at
                    )
                    VALUES (:key, :owner, :driver, :sha, :size, :mime, FALSE, 'active', NULL)
                    ON CONFLICT (storage_key) DO UPDATE SET
                        status = 'active',
                        orphaned_at = NULL
                    """
                ),
                {
                    "key": blob_meta.storage_key,
                    "owner": user.uid,
                    "driver": blob_meta.storage_driver,
                    "sha": blob_meta.content_sha256,
                    "size": blob_meta.byte_size,
                    "mime": blob_meta.mime_type,
                },
            )
        row = JobPackRow(
            id=f"jpk_{uuid.uuid4().hex[:14]}",
            owner_id=user.uid,
            name=sanitize_bounded_text(manifest.name, 200),
            description=sanitize_bounded_text(manifest.description, 2000),
            version=sanitize_bounded_text(manifest.version, 32),
            scope=manifest.scope,
            enabled=True,
            manifest_json={
                "domainKey": (manifest.domain_key or "").strip().lower() or None,
                "domains": [str(d).strip().lower() for d in manifest.domains if str(d).strip()],
                "rules": [sanitize_bounded_text(r, 400) for r in manifest.rules if r.strip()],
                "prompts": [sanitize_bounded_text(p, 600) for p in manifest.prompts if p.strip()],
            },
            storage_key=storage_key,
        )
        session.add(row)
        await session.flush()
        await append_hash_chained_audit(
            session,
            owner_id=user.uid,
            actor_uid=user.uid,
            workspace_id=None,
            action="job_pack.installed",
            severity="info",
            details={"packId": row.id, "name": row.name, "version": row.version},
        )
        all_rows = (
            await session.execute(
                select(JobPackRow)
                .where(JobPackRow.owner_id == user.uid)
                .order_by(JobPackRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "jobPack": _serialize_pack(row),
            "jobPacks": [_serialize_pack(r) for r in all_rows],
        }


@router.patch("/{pack_id}")
async def update_job_pack(
    pack_id: str,
    body: UpdateJobPackBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    pid = validate_safe_id(pack_id, "pack_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(JobPackRow, pid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="بسته کاری یافت نشد.")
        if body.name is not None:
            row.name = sanitize_bounded_text(body.name, 200)
        if body.description is not None:
            row.description = sanitize_bounded_text(body.description, 2000)
        if body.scope is not None or body.kind is not None:
            row.scope = body.scope or body.kind or row.scope
        if body.enabled is not None:
            row.enabled = body.enabled
        if body.rules is not None or body.prompts is not None or body.domain_key is not None or body.domains is not None:
            m = dict(row.manifest_json or {})
            if body.domain_key is not None:
                m["domainKey"] = body.domain_key.strip().lower() or None
            if body.domains is not None:
                m["domains"] = [str(d).strip().lower() for d in body.domains if str(d).strip()]
            if body.rules is not None:
                m["rules"] = [sanitize_bounded_text(r, 400) for r in body.rules if r.strip()]
            if body.prompts is not None:
                m["prompts"] = [sanitize_bounded_text(p, 600) for p in body.prompts if p.strip()]
            row.manifest_json = m
        await session.flush()
        all_rows = (
            await session.execute(
                select(JobPackRow)
                .where(JobPackRow.owner_id == user.uid)
                .order_by(JobPackRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "jobPack": _serialize_pack(row),
            "jobPacks": [_serialize_pack(r) for r in all_rows],
        }


@router.delete("/{pack_id}")
async def delete_job_pack(
    pack_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    pid = validate_safe_id(pack_id, "pack_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(JobPackRow, pid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="بسته کاری یافت نشد.")
        blob_key = row.storage_key
        await session.delete(row)
        await session.flush()
        if blob_key:
            await session.execute(
                text("SELECT mark_blob_orphan_if_unreferenced(:key, :owner)"),
                {"key": blob_key, "owner": user.uid},
            )
        all_rows = (
            await session.execute(
                select(JobPackRow)
                .where(JobPackRow.owner_id == user.uid)
                .order_by(JobPackRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "deleted": True,
            "id": pid,
            "jobPacks": [_serialize_pack(r) for r in all_rows],
        }


@router.get("/{pack_id}/export")
async def export_job_pack_zip(
    pack_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> Response:
    """Export a Job Pack as a clean portable ZIP archive containing manifest.json."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    pid = validate_safe_id(pack_id, "pack_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(JobPackRow, pid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="بسته کاری یافت نشد.")
        manifest = {
            "name": row.name,
            "description": row.description,
            "version": row.version,
            "scope": row.scope,
            "rules": (row.manifest_json or {}).get("rules", []),
            "prompts": (row.manifest_json or {}).get("prompts", []),
        }
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2))
        return Response(
            content=buf.getvalue(),
            media_type="application/zip",
            headers={"Content-Disposition": f'attachment; filename="{pid}.zip"'},
        )
