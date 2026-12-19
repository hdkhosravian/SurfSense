"""SSRF-guarded live provider model probing (/models, /api/tags), persistent connections CRUD, embedding probe, and /system/status health."""

from __future__ import annotations

import os
import time
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field
from sqlalchemy import select

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import UserConnectionRow
from rag_core.embedder import probe_embedding_model
from security_guard.schemas import ApiModel
from security_guard.ssrf import validate_safe_http_url
from security_guard.validators import sanitize_bounded_text, validate_safe_id

router = APIRouter(tags=["connections"])

_KIND_MAP: dict[str, tuple[str, str]] = {
    "llm": ("llm", "ALLOWED_LLM_HOSTS"),
    "embedding": ("embedding", "ALLOWED_EMBEDDING_HOSTS"),
    "reranker": ("reranker", "ALLOWED_RERANKER_HOSTS"),
    "ollama": ("ollama", "ALLOWED_LLM_HOSTS"),
    "vllm": ("vllm", "ALLOWED_LLM_HOSTS"),
    "openai_compatible": ("openai_compatible", "ALLOWED_LLM_HOSTS"),
    "lm_studio": ("openai_compatible", "ALLOWED_LLM_HOSTS"),
    "gemini": ("openai_compatible", "ALLOWED_LLM_HOSTS"),
    "anthropic": ("openai_compatible", "ALLOWED_LLM_HOSTS"),
}


def _normalize_kind(raw: str) -> tuple[str, str]:
    cleaned = raw.strip().lower().replace("-", "_").replace(" ", "_")
    if cleaned not in _KIND_MAP:
        raise HTTPException(status_code=400, detail=f"Unsupported provider kind: {raw}")
    return _KIND_MAP[cleaned]


class TestConnectionBody(ApiModel):
    kind: str = "openai-compatible"
    base_url: str
    air_gapped: bool = True
    api_key: str | None = None


class CreateConnectionBody(ApiModel):
    name: str = Field(min_length=1, max_length=200)
    kind: str = "openai-compatible"
    base_url: str = Field(min_length=4, max_length=1024)
    enabled: bool = True
    status: str = "untested"
    models_count: int = 0


class UpdateConnectionBody(ApiModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    kind: str | None = None
    base_url: str | None = Field(default=None, min_length=4, max_length=1024)
    enabled: bool | None = None
    status: str | None = None
    models_count: int | None = None


class ProbeEmbeddingBody(ApiModel):
    model_id: str = Field(min_length=1, max_length=240)
    runner_kind: str = "openai-compatible"
    base_url: str | None = None
    dimensions: int = Field(default=768, ge=0, le=8192)
    send_dimensions_param: bool = True
    query_prefix: str = ""
    document_prefix: str = ""
    air_gapped: bool = True


def _serialize_connection(row: UserConnectionRow) -> dict[str, Any]:
    return {
        "id": row.id,
        "name": row.name,
        "kind": row.kind,
        "baseUrl": row.base_url,
        "status": row.status,
        "enabled": row.enabled,
        "modelsCount": row.models_count,
        "createdAt": row.created_at.isoformat() if row.created_at else None,
        "updatedAt": row.updated_at.isoformat() if row.updated_at else None,
    }


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    return pool


@router.get("/connections")
async def list_connections(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(UserConnectionRow)
                .where(UserConnectionRow.owner_id == user.uid)
                .order_by(UserConnectionRow.created_at.asc())
            )
        ).scalars().all()
        return {"connections": [_serialize_connection(r) for r in rows]}


@router.post("/connections", status_code=201)
async def create_connection(
    body: CreateConnectionBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    _, allowlist_env = _normalize_kind(body.kind)
    validation = await validate_safe_http_url(
        body.base_url,
        allow_loopback_only=True,
        specific_allowlist_env=allowlist_env,
        skip_dns_in_offline=True,
    )
    if not validation.valid or not validation.normalized:
        raise HTTPException(status_code=400, detail=validation.error or "Endpoint blocked by SSRF guard.")

    async with tenant_session(pool.session_factory, user.uid) as session:
        row = UserConnectionRow(
            id=f"conn_{uuid.uuid4().hex[:14]}",
            owner_id=user.uid,
            name=sanitize_bounded_text(body.name, 200),
            kind=sanitize_bounded_text(body.kind, 48),
            base_url=validation.normalized,
            status=sanitize_bounded_text(body.status, 32),
            enabled=body.enabled,
            models_count=max(0, int(body.models_count)),
        )
        session.add(row)
        await session.flush()
        all_rows = (
            await session.execute(
                select(UserConnectionRow)
                .where(UserConnectionRow.owner_id == user.uid)
                .order_by(UserConnectionRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "connection": _serialize_connection(row),
            "connections": [_serialize_connection(r) for r in all_rows],
        }


@router.patch("/connections/{conn_id}")
async def update_connection(
    conn_id: str,
    body: UpdateConnectionBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    cid = validate_safe_id(conn_id, "conn_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserConnectionRow, cid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="Connection not found.")
        if body.name is not None:
            row.name = sanitize_bounded_text(body.name, 200)
        if body.kind is not None:
            _normalize_kind(body.kind)
            row.kind = sanitize_bounded_text(body.kind, 48)
        if body.base_url is not None:
            _, allowlist_env = _normalize_kind(row.kind)
            validation = await validate_safe_http_url(
                body.base_url,
                allow_loopback_only=True,
                specific_allowlist_env=allowlist_env,
                skip_dns_in_offline=True,
            )
            if not validation.valid or not validation.normalized:
                raise HTTPException(status_code=400, detail=validation.error or "Endpoint blocked by SSRF guard.")
            row.base_url = validation.normalized
        if body.enabled is not None:
            row.enabled = body.enabled
        if body.status is not None:
            row.status = sanitize_bounded_text(body.status, 32)
        if body.models_count is not None:
            row.models_count = max(0, int(body.models_count))
        await session.flush()
        all_rows = (
            await session.execute(
                select(UserConnectionRow)
                .where(UserConnectionRow.owner_id == user.uid)
                .order_by(UserConnectionRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "connection": _serialize_connection(row),
            "connections": [_serialize_connection(r) for r in all_rows],
        }


@router.delete("/connections/{conn_id}")
async def delete_connection(
    conn_id: str,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    cid = validate_safe_id(conn_id, "conn_id")
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserConnectionRow, cid)
        if row is None or row.owner_id != user.uid:
            raise HTTPException(status_code=404, detail="Connection not found.")
        await session.delete(row)
        await session.flush()
        all_rows = (
            await session.execute(
                select(UserConnectionRow)
                .where(UserConnectionRow.owner_id == user.uid)
                .order_by(UserConnectionRow.created_at.asc())
            )
        ).scalars().all()
        return {
            "deleted": True,
            "id": cid,
            "connections": [_serialize_connection(r) for r in all_rows],
        }


@router.post("/connections/test")
async def test_provider_connection(
    body: TestConnectionBody,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Probe an OpenAI-compatible (/models) or Ollama (/api/tags) server safely."""
    _ = user
    canonical_kind, allowlist_env = _normalize_kind(body.kind)
    validation = await validate_safe_http_url(
        body.base_url,
        allow_loopback_only=True,
        specific_allowlist_env=allowlist_env,
        skip_dns_in_offline=body.air_gapped,
    )
    if not validation.valid or not validation.normalized:
        raise HTTPException(status_code=400, detail=validation.error or "Endpoint blocked by SSRF guard.")
    if body.air_gapped and not validation.is_internal:
        raise HTTPException(status_code=403, detail="External endpoints are blocked in Air-Gapped mode.")

    import httpx

    base = validation.normalized.rstrip("/")
    probe_url = f"{base}/api/tags" if canonical_kind == "ollama" else f"{base}/models"
    headers: dict[str, str] = {}
    if body.api_key and body.api_key.strip():
        headers["Authorization"] = f"Bearer {body.api_key.strip()}"
    t0 = time.monotonic()
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=False) as client:
            resp = await client.get(probe_url, headers=headers)
            latency_ms = int((time.monotonic() - t0) * 1000)
            resp.raise_for_status()
            data = resp.json()
    except Exception as exc:
        return {
            "ok": False,
            "endpoint": probe_url,
            "latencyMs": int((time.monotonic() - t0) * 1000),
            "models": [],
            "modelsCount": 0,
            "error": str(exc)[:300],
        }

    models: list[str] = []
    if isinstance(data, dict):
        if isinstance(data.get("models"), list):
            models = [str(m.get("name") or m.get("id") or "") for m in data["models"] if isinstance(m, dict)]
        elif isinstance(data.get("data"), list):
            models = [str(m.get("id") or "") for m in data["data"] if isinstance(m, dict)]

    clean_models = [m for m in models if m][:50]
    return {
        "ok": True,
        "endpoint": probe_url,
        "latencyMs": latency_ms,
        "models": clean_models,
        "modelsCount": len(clean_models),
    }


@router.post("/connections/probe-embedding")
async def probe_embedding_endpoint(
    body: ProbeEmbeddingBody,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Probe an embedding model to measure true vector dimensions and Persian cosine calibration."""
    _ = user
    if body.base_url:
        validation = await validate_safe_http_url(
            body.base_url,
            allow_loopback_only=True,
            specific_allowlist_env="ALLOWED_EMBEDDING_HOSTS",
            skip_dns_in_offline=body.air_gapped,
        )
        if not validation.valid or not validation.normalized:
            raise HTTPException(status_code=400, detail=validation.error or "Embedding endpoint blocked by SSRF guard.")
        if body.air_gapped and not validation.is_internal:
            raise HTTPException(status_code=403, detail="External embedding endpoints are blocked in Air-Gapped mode.")
        target_url = validation.normalized
    else:
        target_url = None

    try:
        probe = await probe_embedding_model(
            model_id=body.model_id,
            runner_kind=body.runner_kind.replace("-", "_"),
            base_url=target_url or "",
            dimensions=body.dimensions,
            send_dimensions_param=body.send_dimensions_param,
            query_prefix=body.query_prefix,
            document_prefix=body.document_prefix,
            air_gapped=body.air_gapped,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Embedding probe failed: {exc}") from exc

    return {
        "ok": probe.ok,
        "modelId": body.model_id,
        "runnerKind": body.runner_kind.replace("-", "_"),
        "actualDimensions": probe.actual_dimensions,
        "requestedDimensions": probe.requested_dimensions,
        "dimensionsMatched": probe.dimensions_matched,
        "dimensions": probe.actual_dimensions,
        "calibratedCosineFloor": probe.calibrated_cosine_floor,
        "cosineFloor": probe.calibrated_cosine_floor,
        "relatedSimilarity": probe.related_similarity,
        "unrelatedSimilarity": probe.unrelated_similarity,
        "latencyMs": probe.latency_ms,
        "providerLabel": probe.provider_label,
        "message": probe.message,
    }


@router.get("/system/status")
async def get_system_status(request: Request) -> dict[str, Any]:
    """Return live subsystem readiness for PostgreSQL, Qdrant, Redis, BlobStore, and Gemini key presence."""
    st = request.app.state
    pool = getattr(st, "db_pool", None)
    pg_ok = await pool.ping() if pool is not None else False

    qdrant = getattr(st, "qdrant", None)
    qdrant_ok = await qdrant.is_healthy() if qdrant is not None else False

    redis_ok = False
    redis_client = getattr(st, "redis_client", None)
    if redis_client is not None:
        try:
            redis_ok = bool(await redis_client.ping())
        except Exception:
            redis_ok = False

    blob_driver = getattr(getattr(st, "blob_store", None), "driver_name", "unconfigured")
    gemini_ok = bool(os.environ.get("GEMINI_API_KEY", "").strip())
    require_auth = os.environ.get("REQUIRE_API_AUTH", "true").strip().lower() not in {"0", "false", "no"}
    return {
        "status": "ok" if pg_ok else "degraded",
        "version": "2.0.0",
        "appVersion": "2.0.0",
        "backendMode": "fastapi-v2",
        "backendConnected": pg_ok,
        "postgresConnected": pg_ok,
        "qdrantConnected": qdrant_ok,
        "redisConnected": redis_ok,
        "blobDriver": blob_driver,
        "geminiConfigured": gemini_ok,
        "requireApiAuth": require_auth,
        "backendStatus": {
            "postgresConnected": pg_ok,
            "qdrantConnected": qdrant_ok,
            "redisConnected": redis_ok,
            "blobDriver": blob_driver,
            "geminiConfigured": gemini_ok,
        },
    }
