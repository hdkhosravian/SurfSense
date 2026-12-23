"""Records jobs that fail, run out of time, or lose the process that ran them."""

from __future__ import annotations

import re
from collections.abc import Awaitable, Callable
from datetime import datetime, timedelta, timezone
from typing import Any

from sqlalchemy import delete, select

from blob_store.protocol import BlobNotFoundError
from db.rls import tenant_session, worker_session
from db.schema import DocumentChunkRow, DocumentRow, IngestionJobRow, VectorSyncOutboxRow

TIMED_OUT = "پردازش این سند از زمان مجاز بیشتر طول کشید و متوقف شد. سند را به بخش‌های کوچک‌تر تقسیم کنید یا دوباره نمایه‌سازی کنید."
_LOST = "پردازش این سند ناتمام ماند، چون سرویس پردازش متوقف شده بود. دوباره نمایه‌سازی کنید."
_OLD_CONTENT_STAYS = " نسخه پیشین سند همچنان قابل جست‌وجوست."
_PERSIAN_RE = re.compile(r"[\u0600-\u06FF]")


class IngestionFailure(ValueError):
    """A failure whose message is written for the user."""


def failure_message(exc: BaseException) -> str:
    """Return what the user may read. Other errors can quote the document, so only their type is shown."""
    if isinstance(exc, BlobNotFoundError):
        return "فایل اصلی این سند در مخزن فایل‌ها پیدا نشد؛ آن را دوباره بارگذاری کنید."
    if isinstance(exc, ValueError) and _PERSIAN_RE.search(str(exc)):
        return str(exc)[:1000]
    return f"پردازش سند با خطای داخلی متوقف شد ({type(exc).__name__})."


async def newest_job_id(session: Any, document_id: str) -> str | None:
    return await session.scalar(
        select(IngestionJobRow.id)
        .where(IngestionJobRow.document_id == document_id)
        .order_by(IngestionJobRow.created_at.desc())
        .limit(1)
    )


async def _fail(session: Any, job: IngestionJobRow, message: str) -> str:
    if await newest_job_id(session, job.document_id) == job.id:
        doc = await session.get(DocumentRow, job.document_id)
        if doc is not None:
            doc.vector_indexing_state = "failed"
        chunk = select(DocumentChunkRow.id).where(DocumentChunkRow.document_id == job.document_id).limit(1)
        if await session.scalar(chunk):
            message += _OLD_CONTENT_STAYS
    job.status = "failed"
    job.error_message = message
    return message


async def record_job_failure(session_factory: Any, owner_id: str, job_id: str, message: str) -> str:
    """Mark the job and its document as failed; return the message the user will read."""
    async with tenant_session(session_factory, owner_id) as session:
        job = await session.get(IngestionJobRow, job_id)
        return message if job is None else await _fail(session, job, message)


async def sweep_stale_jobs(
    session_factory: Any, *, older_than_seconds: int, is_alive: Callable[[str], Awaitable[bool]]
) -> int:
    """Fail the unfinished jobs that no process holds any more."""
    cutoff = datetime.now(timezone.utc) - timedelta(seconds=older_than_seconds)
    async with worker_session(session_factory) as session:
        stale = (
            await session.execute(
                select(IngestionJobRow).where(
                    IngestionJobRow.status.in_(("queued", "running")), IngestionJobRow.updated_at < cutoff
                )
            )
        ).scalars().all()
        lost = [job for job in stale if not await is_alive(job.id)]
        for job in lost:
            await _fail(session, job, _LOST)
        # No job runs this long, so nobody will write these points; free the queue behind them.
        await session.execute(
            delete(VectorSyncOutboxRow).where(
                VectorSyncOutboxRow.status == "reserved", VectorSyncOutboxRow.created_at < cutoff
            )
        )
        return len(lost)
