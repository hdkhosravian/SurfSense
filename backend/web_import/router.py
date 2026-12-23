"""Real web page (trafilatura + markdownify), YouTube transcript, and SearxNG import endpoints."""

from __future__ import annotations

import asyncio
import logging
import os
import re
from typing import Any
from urllib.parse import parse_qs, urljoin, urlparse

from fastapi import APIRouter, Depends, HTTPException, Request

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import UserSettingsRow
from security_guard.pinned_http import pinned_client
from security_guard.schemas import ApiModel
from security_guard.ssrf import validate_safe_http_url
from security_guard.validators import sanitize_bounded_text
from settings_store.egress_rules import WEB_CATEGORIES, load_user_egress_allowlist
from settings_store.offline_mode import refuse_when_offline

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/web-import", tags=["web-import"])


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool


_YT_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
_MAX_WEB_BYTES = 4 * 1024 * 1024


class WebImportBody(ApiModel):
    url: str
    # Whose saved offline switch counts. Without it, the caller's own library.
    workspace_id: str | None = None
    air_gapped: bool = False
    preferred_languages: list[str] = ["fa", "en"]


class WebSearchBody(ApiModel):
    query: str
    workspace_id: str | None = None
    air_gapped: bool = False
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


def _decode_page(raw: bytes, header_charset: str | None) -> str:
    """Trust the server's header first. Many Persian sites still send windows-1256 and say so only in the page."""
    if header_charset:
        try:
            return raw.decode(header_charset, errors="replace")
        except LookupError:
            pass  # not a real charset name
    from trafilatura.utils import decode_file

    return decode_file(raw)


@router.post("/fetch")
async def fetch_web_or_youtube(
    body: WebImportBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Fetch a public web article or YouTube transcript after strict SSRF, Air-Gapped, and Egress Allowlist validation."""
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        await refuse_when_offline(session, user.uid, body.workspace_id, body.air_gapped)
        user_allowlist = await load_user_egress_allowlist(session, user.uid, WEB_CATEGORIES)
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
            logger.warning("YouTube transcript failed for %s: %s", video_id, exc)
            raise HTTPException(
                status_code=422,
                detail="زیرنویس این ویدئو دریافت نشد.",
            ) from exc
        if not content:
            raise HTTPException(status_code=422, detail="این ویدئو زیرنویس ندارد.")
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
        for hop in range(4):
            async with (
                pinned_client(
                    validation,
                    timeout=20.0,
                    headers={"User-Agent": "LenzResearchBot/2.0 (+https://www.lenzresearch.com)"},
                ) as client,
                client.stream("GET", current_url) as resp,
            ):
                if resp.status_code in {301, 302, 303, 307, 308}:
                    location = resp.headers.get("location")
                    if not location or hop >= 3:
                        raise HTTPException(
                            status_code=400,
                            detail="نشانی صفحه بیش از حد تغییر مسیر می‌دهد.",
                        )
                    next_url = urljoin(current_url, location)
                    validation = await validate_safe_http_url(
                        next_url,
                        allow_loopback_only=False,
                        specific_allowlist_env="ALLOWED_WEB_IMPORT_HOSTS",
                        user_allowlist=user_allowlist,
                        skip_dns_in_offline=False,
                    )
                    if not validation.valid or not validation.normalized:
                        raise HTTPException(
                            status_code=400,
                            detail=validation.error or "Redirect target rejected by SSRF guard.",
                        )
                    current_url = validation.normalized
                    continue
                if resp.status_code >= 400:
                    raise HTTPException(
                        status_code=502,
                        detail=f"سایت با خطای HTTP {resp.status_code} پاسخ داد.",
                    )
                buf = bytearray()
                async for chunk in resp.aiter_bytes(chunk_size=65536):
                    buf.extend(chunk)
                    if len(buf) > _MAX_WEB_BYTES:
                        raise HTTPException(status_code=413, detail="حجم صفحه بیشتر از ۴ مگابایت است.")
                html = _decode_page(bytes(buf), resp.charset_encoding)[:2_000_000]
                break
    except HTTPException:
        raise
    except httpx.HTTPError as exc:
        logger.warning("Web import failed: %s", exc)
        raise HTTPException(status_code=502, detail="صفحه دریافت نشد. نشانی و اتصال اینترنت را بررسی کنید.") from exc

    fallback_host = urlparse(current_url).netloc
    try:
        title, extracted = await asyncio.to_thread(_extract_web_markdown_sync, html, fallback_host)
    except Exception as exc:
        logger.warning("Web page could not be read: %s", exc)
        raise HTTPException(status_code=422, detail="محتوای صفحه خوانده نشد.") from exc

    if not extracted:
        raise HTTPException(status_code=422, detail="متن خواندنی در این صفحه پیدا نشد.")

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
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Query a configured SearxNG instance for live web research results."""
    async with tenant_session(_db_pool(request).session_factory, user.uid) as session:
        # Even a local search server passes the query on to public search engines.
        await refuse_when_offline(session, user.uid, body.workspace_id, body.air_gapped)
        saved = await session.get(UserSettingsRow, user.uid)
    searx_url = str((saved.preferences or {}).get("searxUrl") or "").strip() if saved else ""
    searx_url = searx_url or os.environ.get("SEARXNG_BASE_URL", "").strip()
    if not searx_url:
        raise HTTPException(status_code=503, detail="نشانی سرور جست‌وجوی وب (SearxNG) در تنظیمات ثبت نشده است.")

    validation = await validate_safe_http_url(
        searx_url,
        allow_loopback_only=True,
        specific_allowlist_env="ALLOWED_SEARXNG_HOSTS",
        skip_dns_in_offline=False,
    )
    if not validation.valid or not validation.normalized:
        raise HTTPException(status_code=400, detail=validation.error or "نشانی سرور جست‌وجوی وب مجاز نیست.")

    import httpx

    endpoint = validation.normalized.rstrip("/") + "/search"
    try:
        async with pinned_client(validation, timeout=15.0) as client:
            resp = await client.get(
                endpoint,
                params={"q": sanitize_bounded_text(body.query, 400), "format": "json"},
            )
            resp.raise_for_status()
            data = resp.json()
    except (httpx.HTTPError, ValueError) as exc:
        logger.warning("Web search failed: %s", exc)
        raise HTTPException(status_code=502, detail="جست‌وجوی وب انجام نشد.") from exc

    if not isinstance(data, dict):
        raise HTTPException(status_code=502, detail="پاسخ سرویس جست‌وجوی وب خوانده نشد.")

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
