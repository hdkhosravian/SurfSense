"""Real web page (trafilatura + markdownify), YouTube transcript, and SearxNG import endpoints."""

from __future__ import annotations

import asyncio
import os
import re
from typing import Any
from urllib.parse import parse_qs, urljoin, urlparse

from fastapi import APIRouter, Depends, HTTPException, Request

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from security_guard.schemas import ApiModel
from security_guard.ssrf import validate_safe_http_url
from security_guard.validators import sanitize_bounded_text

router = APIRouter(prefix="/web-import", tags=["web-import"])

_YT_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
_MAX_WEB_BYTES = 4 * 1024 * 1024


class WebImportBody(ApiModel):
    url: str
    air_gapped: bool = True
    preferred_languages: list[str] = ["fa", "en"]


class WebSearchBody(ApiModel):
    query: str
    air_gapped: bool = True
    limit: int = 8


def extract_youtube_video_id(url: str) -> str | None:
    """Extract an 11-character YouTube video ID from standard, short, or embed URLs."""
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if host in {"youtu.be", "www.youtu.be"}:
        vid = parsed.path.strip("/").split("/")[0]
        return vid if _YT_ID_RE.match(vid) else None
    if host in {"youtube.com", "www.youtube.com", "m.youtube.com"}:
        if parsed.path == "/watch":
            vid = (parse_qs(parsed.query).get("v") or [""])[0]
            return vid if _YT_ID_RE.match(vid) else None
        parts = [p for p in parsed.path.split("/") if p]
        if len(parts) >= 2 and parts[0] in {"embed", "shorts", "live"}:
            vid = parts[1]
            return vid if _YT_ID_RE.match(vid) else None
    return None


def _fetch_youtube_transcript_sync(video_id: str, languages: list[str]) -> str:
    from youtube_transcript_api import YouTubeTranscriptApi

    api = YouTubeTranscriptApi()
    transcript = api.fetch(video_id, languages=languages or ["fa", "en"])
    lines = [
        f"[{int(entry.start // 60):02d}:{int(entry.start % 60):02d}] {entry.text}"
        for entry in transcript
    ]
    return "\n".join(lines).strip()


def _extract_web_markdown_sync(html: str, fallback_host: str) -> tuple[str, str]:
    import trafilatura
    from markdownify import markdownify

    extracted = trafilatura.extract(
        html,
        output_format="markdown",
        include_tables=True,
        include_links=False,
        favor_recall=True,
    )
    if not extracted or len(extracted.strip()) < 40:
        extracted = markdownify(html, heading_style="ATX")
    meta = trafilatura.extract_metadata(html)
    title = (meta.title if meta and meta.title else fallback_host) or "Web Document"
    return title, (extracted or "").strip()


async def _load_user_egress_allowlist(request: Request, uid: str) -> list[str] | None:
    """Return user's enabled egress hosts if DB is configured and rules exist."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        return None
    from sqlalchemy import select
    from db.rls import tenant_session
    from db.schema import EgressHostRuleRow

    async with tenant_session(pool.session_factory, uid) as session:
        rows = (
            await session.execute(
                select(EgressHostRuleRow.host).where(
                    EgressHostRuleRow.owner_id == uid,
                    EgressHostRuleRow.enabled.is_(True),
                    EgressHostRuleRow.category.in_(["general", "web_import"]),
                )
            )
        ).scalars().all()
        return [str(r) for r in rows] if rows else None


@router.post("/fetch")
async def fetch_web_or_youtube(
    body: WebImportBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Fetch a public web article or YouTube transcript after strict SSRF, Air-Gapped, and Egress Allowlist validation."""
    if body.air_gapped:
        raise HTTPException(
            status_code=403,
            detail="Web and YouTube import is disabled while Air-Gapped mode is active.",
        )

    user_allowlist = await _load_user_egress_allowlist(request, user.uid)
    validation = await validate_safe_http_url(
        body.url,
        allow_loopback_only=False,
        specific_allowlist_env="ALLOWED_WEB_IMPORT_HOSTS",
        user_allowlist=user_allowlist,
        skip_dns_in_offline=False,
    )
    if not validation.valid or not validation.normalized:
        raise HTTPException(status_code=400, detail=validation.error or "URL rejected by SSRF guard.")

    video_id = extract_youtube_video_id(validation.normalized)
    if video_id:
        try:
            content = await asyncio.to_thread(
                _fetch_youtube_transcript_sync,
                video_id,
                body.preferred_languages or ["fa", "en"],
            )
        except Exception as exc:
            raise HTTPException(
                status_code=422,
                detail=f"Unable to fetch YouTube transcript for video {video_id}: {exc}",
            ) from exc
        if not content:
            raise HTTPException(status_code=422, detail="No transcript available for this YouTube video.")
        return {
            "sourceType": "youtube",
            "url": validation.normalized,
            "title": f"YouTube Transcript ({video_id})",
            "content": content,
            "format": "md",
        }

    import httpx

    current_url = validation.normalized
    html = ""
    try:
        async with httpx.AsyncClient(
            timeout=20.0,
            follow_redirects=False,
            headers={"User-Agent": "LenzResearchBot/2.0 (+https://www.lenzresearch.com)"},
        ) as client:
            for hop in range(4):
                async with client.stream("GET", current_url) as resp:
                    if resp.status_code in {301, 302, 303, 307, 308}:
                        location = resp.headers.get("location")
                        if not location or hop >= 3:
                            raise HTTPException(
                                status_code=400,
                                detail="Too many redirects or missing Location header.",
                            )
                        next_url = urljoin(current_url, location)
                        hop_validation = await validate_safe_http_url(
                            next_url,
                            allow_loopback_only=False,
                            specific_allowlist_env="ALLOWED_WEB_IMPORT_HOSTS",
                            user_allowlist=user_allowlist,
                            skip_dns_in_offline=False,
                        )
                        if not hop_validation.valid or not hop_validation.normalized:
                            raise HTTPException(
                                status_code=400,
                                detail=hop_validation.error or "Redirect target rejected by SSRF guard.",
                            )
                        current_url = hop_validation.normalized
                        continue
                    if resp.status_code >= 400:
                        raise HTTPException(
                            status_code=502,
                            detail=f"Upstream website returned HTTP {resp.status_code}.",
                        )
                    buf = bytearray()
                    async for chunk in resp.aiter_bytes(chunk_size=65536):
                        buf.extend(chunk)
                        if len(buf) > _MAX_WEB_BYTES:
                            raise HTTPException(status_code=413, detail="Remote page exceeds 4 MB import limit.")
                    html = buf.decode("utf-8", errors="replace")[:2_000_000]
                    break
    except HTTPException:
        raise
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch remote page: {exc}") from exc

    fallback_host = urlparse(current_url).netloc
    try:
        title, extracted = await asyncio.to_thread(_extract_web_markdown_sync, html, fallback_host)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Failed to parse HTML content: {exc}") from exc

    if not extracted:
        raise HTTPException(status_code=422, detail="No readable text content found on this page.")

    return {
        "sourceType": "web",
        "url": current_url,
        "title": sanitize_bounded_text(title, 300),
        "content": extracted,
        "format": "md",
    }


@router.post("/search")
async def search_searxng(
    body: WebSearchBody,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Query a configured SearxNG instance for live web research results."""
    _ = user
    if body.air_gapped:
        raise HTTPException(status_code=403, detail="Web search is disabled in Air-Gapped mode.")

    searx_url = os.environ.get("SEARXNG_BASE_URL", "").strip()
    if not searx_url:
        raise HTTPException(status_code=503, detail="SEARXNG_BASE_URL is not configured.")

    validation = await validate_safe_http_url(
        searx_url,
        allow_loopback_only=True,
        specific_allowlist_env="ALLOWED_SEARXNG_HOSTS",
        skip_dns_in_offline=False,
    )
    if not validation.valid or not validation.normalized:
        raise HTTPException(status_code=400, detail=validation.error or "Invalid SEARXNG_BASE_URL.")

    import httpx

    endpoint = validation.normalized.rstrip("/") + "/search"
    try:
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=False) as client:
            resp = await client.get(
                endpoint,
                params={"q": sanitize_bounded_text(body.query, 400), "format": "json"},
            )
            resp.raise_for_status()
            data = resp.json()
    except (httpx.HTTPError, ValueError) as exc:
        raise HTTPException(status_code=502, detail=f"SearxNG search failed: {exc}") from exc

    if not isinstance(data, dict):
        raise HTTPException(status_code=502, detail="Unexpected response format from SearxNG.")

    results = [
        {
            "title": str(item.get("title") or ""),
            "url": str(item.get("url") or ""),
            "snippet": str(item.get("content") or ""),
        }
        for item in (data.get("results") or [])[: max(1, min(20, body.limit))]
        if isinstance(item, dict)
    ]
    return {"query": body.query, "results": results}
