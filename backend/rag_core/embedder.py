"""Dense embedder (OpenAI-compatible + Gemini MRL), Redis content-hash LRU, batching, dimension validation, and 4-probe cosineFloor calibration."""

from __future__ import annotations

import hashlib
import json
import math
import os
import time
from dataclasses import dataclass
from typing import Any

from rag_core.llm_client import get_gemini_client, should_attach_server_api_key
from security_guard.ssrf import validate_safe_http_url

_MAX_EMBED_BATCH_SIZE = 64

# 4-probe calibration corpus (2 related Persian/English pairs + 2 unrelated probes) ported from lib/persian-rag/embedder.ts.
_CALIBRATION_PROBES = (
    "سقف مسئولیت قراردادی پیمانکار در ماده ۱۴ قرارداد معادل ۲۰ درصد مبلغ کل قرارداد است.",
    "حداکثر تعهد مالی و جریمه خسارت پیمانکار بر اساس ماده ۱۴ توافق‌نامه چقدر است؟",
    "نتیجه آزمایش HbA1c بیمار در تاریخ ۱۴۰۳/۰۶/۱۲ برابر با ۶.۴ درصد ثبت شده است.",
    "Quarterly operating cash flow increased by 14.2% year-over-year in fiscal Q3.",
)


@dataclass(frozen=True, slots=True)
class EmbedProbeResult:
    ok: bool
    actual_dimensions: int
    requested_dimensions: int
    dimensions_matched: bool
    calibrated_cosine_floor: float
    related_similarity: float
    unrelated_similarity: float
    latency_ms: int
    provider_label: str
    message: str


def cosine_similarity(a: list[float], b: list[float]) -> float:
    if not a or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na > 0 and nb > 0 else 0.0


def l2_normalize(vec: list[float]) -> list[float]:
    norm = math.sqrt(sum(x * x for x in vec))
    if norm <= 0:
        return vec
    return [x / norm for x in vec]


def calibrate_cosine_floor(vectors: list[list[float]]) -> tuple[float, float, float]:
    """Compute empirical ADR 0033 cosineFloor from the 4-probe similarity spread."""
    if len(vectors) < 4:
        return 0.32, 0.75, 0.25
    related = cosine_similarity(vectors[0], vectors[1])
    unrelated_pairs = (
        cosine_similarity(vectors[0], vectors[2]),
        cosine_similarity(vectors[0], vectors[3]),
        cosine_similarity(vectors[1], vectors[2]),
        cosine_similarity(vectors[2], vectors[3]),
    )
    unrelated = sum(unrelated_pairs) / len(unrelated_pairs)
    floor = max(0.05, min(0.75, unrelated + 0.15 * max(0.0, related - unrelated)))
    return round(floor, 4), round(related, 4), round(unrelated, 4)


def _finalize_embedding_vector(vec: list[float], dimensions: int, *, strict_dimensions: bool = True) -> list[float]:
    """Enforce MRL truncation when wider and reject shorter/empty vectors before writing to Qdrant."""
    if not vec:
        raise RuntimeError("Embedding provider returned an empty vector.")
    if dimensions > 0:
        if len(vec) > dimensions:
            return l2_normalize(vec[:dimensions])
        if strict_dimensions and len(vec) < dimensions:
            raise RuntimeError(
                f"Embedding dimension mismatch: expected {dimensions}, received {len(vec)}."
            )
    return vec


async def embed_texts(
    *,
    texts: list[str],
    runner_kind: str,
    base_url: str,
    model_id: str,
    dimensions: int,
    send_dimensions_param: bool = True,
    prefix: str = "",
    air_gapped: bool = True,
    redis_client: Any | None = None,
    strict_dimensions: bool = True,
) -> list[list[float]]:
    """Embed texts in bounded batches (<=64) with Redis content-hash LRU caching and dimension validation."""
    if not texts:
        return []

    prefixed = [f"{prefix}{t}" if prefix else t for t in texts]
    results: list[list[float] | None] = [None] * len(prefixed)
    missing_indices: list[int] = []
    cache_keys: dict[int, str] = {}

    for idx, item in enumerate(prefixed):
        h = hashlib.sha256(f"{runner_kind}|{model_id}|{dimensions}|{item}".encode("utf-8")).hexdigest()
        ck = f"lenz:emb:{h}"
        cache_keys[idx] = ck
        if redis_client is not None:
            try:
                cached = await redis_client.get(ck)
                if cached:
                    parsed = json.loads(cached)
                    if isinstance(parsed, list) and (dimensions <= 0 or len(parsed) == dimensions):
                        results[idx] = parsed
                        continue
            except Exception:
                pass
        missing_indices.append(idx)

    if missing_indices:
        for batch_start in range(0, len(missing_indices), _MAX_EMBED_BATCH_SIZE):
            batch_indices = missing_indices[batch_start : batch_start + _MAX_EMBED_BATCH_SIZE]
            batch_texts = [prefixed[i] for i in batch_indices]
            fresh = await _call_embed_provider(
                texts=batch_texts,
                runner_kind=runner_kind,
                base_url=base_url,
                model_id=model_id,
                dimensions=dimensions,
                send_dimensions_param=send_dimensions_param,
                air_gapped=air_gapped,
            )
            if len(fresh) != len(batch_indices):
                raise RuntimeError(
                    f"Embedding provider returned {len(fresh)} vectors for batch of {len(batch_indices)} texts."
                )
            for pos, vec in zip(batch_indices, fresh):
                final_vec = _finalize_embedding_vector(vec, dimensions, strict_dimensions=strict_dimensions)
                results[pos] = final_vec
                if redis_client is not None:
                    try:
                        await redis_client.setex(cache_keys[pos], 86400 * 7, json.dumps(final_vec))
                    except Exception:
                        pass

    return [r or [] for r in results]


async def _call_embed_provider(
    *,
    texts: list[str],
    runner_kind: str,
    base_url: str,
    model_id: str,
    dimensions: int,
    send_dimensions_param: bool,
    air_gapped: bool,
) -> list[list[float]]:
    if runner_kind == "gemini":
        if air_gapped:
            raise RuntimeError("Gemini embedding is blocked while Air-Gapped mode is active.")
        api_key = os.environ.get("GEMINI_API_KEY", "").strip()
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY is not configured.")
        from google.genai import types

        client = get_gemini_client(api_key)
        cfg = types.EmbedContentConfig(output_dimensionality=dimensions) if send_dimensions_param and dimensions else None
        resp = await client.aio.models.embed_content(
            model=model_id or "gemini-embedding-001",
            contents=texts,
            config=cfg,
        )
        return [list(e.values) for e in (resp.embeddings or [])]

    resolved_base_url = (
        base_url.strip()
        or os.environ.get("EMBEDDING_BASE_URL", "").strip()
        or os.environ.get("OPENAI_COMPATIBLE_BASE_URL", "").strip()
    )
    validation = await validate_safe_http_url(
        resolved_base_url,
        allow_loopback_only=True,
        specific_allowlist_env="ALLOWED_EMBEDDING_HOSTS",
        skip_dns_in_offline=air_gapped,
    )
    if not validation.valid or not validation.normalized:
        raise RuntimeError(validation.error or "Embedding base URL rejected by SSRF guard.")
    if air_gapped and not validation.is_internal:
        raise RuntimeError("External embedding endpoints are blocked while Air-Gapped mode is on.")

    import httpx

    headers = {"Content-Type": "application/json"}
    emb_key = os.environ.get("EMBEDDING_API_KEY", "").strip()
    oai_key = os.environ.get("OPENAI_COMPATIBLE_API_KEY", "").strip()
    if emb_key and should_attach_server_api_key(validation.normalized, configured_base_env="EMBEDDING_BASE_URL"):
        headers["Authorization"] = f"Bearer {emb_key}"
    elif oai_key and should_attach_server_api_key(
        validation.normalized, configured_base_env="OPENAI_COMPATIBLE_BASE_URL"
    ):
        headers["Authorization"] = f"Bearer {oai_key}"

    endpoint = validation.normalized.rstrip("/") + "/embeddings"
    payload: dict[str, Any] = {"model": model_id, "input": texts}
    if send_dimensions_param and dimensions > 0:
        payload["dimensions"] = dimensions

    async with httpx.AsyncClient(timeout=30.0, follow_redirects=False) as client:
        res = await client.post(endpoint, headers=headers, json=payload)
        res.raise_for_status()
        data = res.json()
        ordered = sorted(data.get("data", []), key=lambda item: item.get("index", 0))
        return [list(item["embedding"]) for item in ordered]


async def probe_embedding_model(
    *,
    runner_kind: str,
    base_url: str,
    model_id: str,
    dimensions: int,
    send_dimensions_param: bool = True,
    query_prefix: str = "",
    document_prefix: str = "",
    air_gapped: bool = True,
) -> EmbedProbeResult:
    """Probe any configured embedder with 4 Persian/English texts to verify dims and calibrate cosineFloor."""
    started = time.perf_counter()
    try:
        vectors = await embed_texts(
            texts=list(_CALIBRATION_PROBES),
            runner_kind=runner_kind,
            base_url=base_url,
            model_id=model_id,
            dimensions=dimensions,
            send_dimensions_param=send_dimensions_param,
            prefix=document_prefix or query_prefix,
            air_gapped=air_gapped,
            strict_dimensions=False,
        )
        latency_ms = int((time.perf_counter() - started) * 1000)
        actual_dim = len(vectors[0]) if vectors else 0
        floor, rel_sim, unrel_sim = calibrate_cosine_floor(vectors)
        matched = actual_dim == dimensions or dimensions <= 0
        return EmbedProbeResult(
            ok=actual_dim > 0,
            actual_dimensions=actual_dim,
            requested_dimensions=dimensions,
            dimensions_matched=matched,
            calibrated_cosine_floor=floor,
            related_similarity=rel_sim,
            unrelated_similarity=unrel_sim,
            latency_ms=latency_ms,
            provider_label=f"{runner_kind}:{model_id}",
            message=(
                f"مدل برداری آماده است ({actual_dim} بُعد، کف کسینوسی کالیبره‌شده: {floor})."
                if matched
                else f"عدم تطابق بُعد بردار: درخواستی {dimensions} ولی خروجی مدل {actual_dim} است."
            ),
        )
    except Exception as exc:
        latency_ms = int((time.perf_counter() - started) * 1000)
        return EmbedProbeResult(
            ok=False,
            actual_dimensions=0,
            requested_dimensions=dimensions,
            dimensions_matched=False,
            calibrated_cosine_floor=0.32,
            related_similarity=0.0,
            unrelated_similarity=0.0,
            latency_ms=latency_ms,
            provider_label=f"{runner_kind}:{model_id}",
            message=f"خطا در تست مدل برداری: {exc}",
        )
