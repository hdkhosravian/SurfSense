"""Read every document of a review in the background. A review that dies continues where it stopped."""

from __future__ import annotations

import asyncio
import logging
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import Any

from fastapi import HTTPException
from sqlalchemy import func, or_, select, update

from access_control.workspace_guard import require_workspace_write_access
from db.rls import tenant_session, worker_session
from db.schema import DocumentRow, FullReviewItemRow, FullReviewRow
from full_review.ask_model import ask_about_part
from full_review.parts import Part, rows_left_out, split_parts
from full_review.verdict import PartVerdict, State, Threshold, combine, read_part
from rag_core.llm_client import LlmClientError, model_timeout_seconds
from research.scope import ReadScope, resolve_scope
from settings_store.model_resolution import resolve_model_config

logger = logging.getLogger(__name__)

# Four sections at a time is also what indexing asks of a model.
_CALLS_AT_ONCE = 4
_TRIES = 2
# Longer than one model call may take, so only a dead review looks silent.
_SILENT_AFTER = timedelta(seconds=max(600.0, 3 * model_timeout_seconds()))
# This many documents in a row without one readable reply mean that the model is away, not that they are hard.
_GIVE_UP_AFTER = 5


class ReviewStopped(Exception):
    """A person stopped the review, or another process owns it now."""


def threshold_of(stored: dict[str, Any] | None) -> Threshold | None:
    return Threshold(stored["compare"], Decimal(stored["value"]), stored["unit"]) if stored else None


async def _claim(session: Any, review_id: str) -> FullReviewRow | None:
    silent = datetime.now(timezone.utc) - _SILENT_AFTER
    claimed = await session.scalar(
        update(FullReviewRow)
        .where(
            FullReviewRow.id == review_id,
            FullReviewRow.status == "running",
            or_(FullReviewRow.heartbeat_at.is_(None), FullReviewRow.heartbeat_at < silent),
        )
        .values(heartbeat_at=func.now(), run_token=uuid.uuid4().hex)
        .returning(FullReviewRow.id)
    )
    return await session.get(FullReviewRow, claimed, populate_existing=True) if claimed else None


def _owned(review: FullReviewRow) -> tuple[Any, ...]:
    """The review, as long as this run owns it. A person may stop and continue it during one model call."""
    return FullReviewRow.id == review.id, FullReviewRow.run_token == review.run_token


async def _beat(session_factory: Any, uid: str, review: FullReviewRow) -> None:
    async with tenant_session(session_factory, uid) as session:
        alive = await session.scalar(
            update(FullReviewRow)
            .where(*_owned(review), FullReviewRow.status == "running")
            .values(heartbeat_at=func.now())
            .returning(FullReviewRow.id)
        )
    if alive is None:
        raise ReviewStopped


async def _scope(session: Any, review: FullReviewRow, uid: str) -> ReadScope:
    """What the person who asked may read now. The database lets a worker read everything, so it does not say no."""
    try:
        await require_workspace_write_access(session, review.workspace_id, uid)
        return await resolve_scope(session, workspace_id=review.workspace_id, uid=uid, include_global_library=True)
    except HTTPException as exc:
        raise RuntimeError(
            "کسی که این بررسی را شروع کرد دیگر به این فضای کاری دسترسی ویرایش ندارد. "
            "صاحب فضای کاری می‌تواند بررسی را ادامه دهد."
        ) from exc


async def _open_text(session: Any, scope: ReadScope, document_id: str) -> tuple[str, str | None]:
    """The title and the text of a document; the text is None when it is in the trash or closed to the person."""
    row = (
        await session.execute(
            select(DocumentRow.title, DocumentRow.raw_text, DocumentRow.container_type, DocumentRow.folder_id).where(
                DocumentRow.id == document_id, *scope.filters()
            )
        )
    ).one_or_none()
    if row is None or not scope.readable(document_id, row.container_type, row.folder_id):
        return "", None
    return row.title, row.raw_text


class _Reader:
    """Asks the model about parts, a few at a time, and shows between them that the review is alive."""

    def __init__(self, session_factory: Any, uid: str, review: FullReviewRow, models: Any) -> None:
        self.session_factory, self.uid, self.review, self.models = session_factory, uid, review, models
        self.threshold = threshold_of(review.threshold)
        self.calls = asyncio.Semaphore(_CALLS_AT_ONCE)

    async def read_part(self, part: Part, title: str) -> PartVerdict | None:
        async with self.calls:
            for _ in range(_TRIES):
                # Before the call, so that nobody pays for a review that a person has stopped.
                await _beat(self.session_factory, self.uid, self.review)
                try:
                    reply = await ask_about_part(
                        criterion=self.review.criterion,
                        threshold=self.threshold,
                        title=title,
                        part_text=part.text,
                        rag_config=self.models.rag_config,
                        air_gapped=self.models.air_gapped,
                    )
                    return read_part(reply, part.text, start=part.start, threshold=self.threshold)
                except (LlmClientError, ValueError) as exc:
                    logger.warning("A part of a review could not be read: %s", exc)
        return None

    async def read_document(self, item_id: str, document_id: str) -> bool:
        """Store the verdict about one document. False when the model did not answer about any part of it."""
        async with tenant_session(self.session_factory, self.uid) as session:
            title, text = await _open_text(session, await _scope(session, self.review, self.uid), document_id)
        verdicts: list[PartVerdict | None] = []
        state: State
        quotes: list[tuple[int, int]] = []
        if text is None:
            state, note = "failed", "این سند حذف شده یا دیگر در دسترس شما نیست."
        elif not (parts := split_parts(text)):
            state, note = "unreadable", "این سند متن خواندنی ندارد."
        else:
            verdicts = list(await asyncio.gather(*(self.read_part(part, title) for part in parts)))
            state, quotes, note = combine(verdicts)
            if state == "not_found" and (left_out := rows_left_out(text)):
                state = "uncertain"
                note = f"{left_out} ردیف از جدول‌های این سند در متن آن نیست و خوانده نشد. خود فایل را ببینید."
        async with tenant_session(self.session_factory, self.uid) as session:
            await session.execute(
                update(FullReviewItemRow)
                .where(FullReviewItemRow.id == item_id, select(FullReviewRow.id).where(*_owned(self.review)).exists())
                .values(
                    state=state,
                    note=note,
                    quotes=[{"start": a, "end": b, "text": (text or "")[a:b]} for a, b in quotes],
                )
            )
        return not verdicts or any(verdicts)


async def _run(session_factory: Any, uid: str, review: FullReviewRow) -> None:
    async with tenant_session(session_factory, uid) as session:
        scope = await _scope(session, review, uid)
        models = await resolve_model_config(session, owner_id=review.owner_id, workspace=scope.workspace)
        waiting = (
            await session.execute(
                select(FullReviewItemRow.id, FullReviewItemRow.document_id)
                .where(FullReviewItemRow.review_id == review.id, FullReviewItemRow.state == "pending")
                .order_by(FullReviewItemRow.id)
            )
        ).all()
    reader = _Reader(session_factory, uid, review, models)
    silent: list[str] = []
    for first in range(0, len(waiting), _CALLS_AT_ONCE):
        group = waiting[first : first + _CALLS_AT_ONCE]
        answered = await asyncio.gather(*(reader.read_document(item_id, doc_id) for item_id, doc_id in group))
        for (item_id, _), answer in zip(group, answered, strict=True):
            silent = [] if answer else [*silent, item_id]
        if len(silent) >= _GIVE_UP_AFTER:
            async with tenant_session(session_factory, uid) as session:
                await session.execute(
                    update(FullReviewItemRow)
                    .where(FullReviewItemRow.id.in_(silent), select(FullReviewRow.id).where(*_owned(review)).exists())
                    .values(state="pending", note="")
                )
            raise RuntimeError("مدل زبانی پاسخ نمی‌دهد. پس از بررسی اتصال مدل، ادامه‌ی بررسی را بزنید.")


async def run_review(*, review_id: str, asked_by: str, session_factory: Any) -> str:
    """Run one review to its end and return the state that it reached."""
    async with tenant_session(session_factory, asked_by) as session:
        review = await _claim(session, review_id)
    if review is None:
        return "skipped"
    status, error = "finished", None
    try:
        await _run(session_factory, asked_by, review)
    except ReviewStopped:
        return "stopped"
    except Exception as exc:
        logger.exception("Full review %s failed", review_id)
        status = "failed"
        error = (
            str(exc)[:1000]
            if isinstance(exc, RuntimeError) and str(exc)
            else "بررسی به خطا خورد. ادامه‌ی بررسی را بزنید."
        )
    async with tenant_session(session_factory, asked_by) as session:
        await session.execute(
            update(FullReviewRow)
            .where(*_owned(review), FullReviewRow.status == "running")
            .values(status=status, error=error)
        )
    return status


# asyncio keeps only a weak reference to a task, so a review would be collected halfway.
_reviews_here: set[asyncio.Task[str]] = set()


def start_review_here(**review: Any) -> None:
    """Review as a task of this process: the worker, or the API when there is no Redis."""
    task = asyncio.create_task(run_review(**review))
    _reviews_here.add(task)
    task.add_done_callback(_reviews_here.discard)


async def stop_reviews_here() -> None:
    """End the reviews before their connections close. Another process continues them once they are silent."""
    reviews = list(_reviews_here)
    for task in reviews:
        task.cancel()
    await asyncio.gather(*reviews, return_exceptions=True)
    _reviews_here.difference_update(reviews)


async def reviews_without_a_worker(session_factory: Any) -> list[tuple[str, str]]:
    """Reviews that nobody runs: just requested and lost, or stopped halfway by a restart."""
    async with worker_session(session_factory) as session:
        silent = datetime.now(timezone.utc) - _SILENT_AFTER
        rows = await session.execute(
            select(FullReviewRow.id, FullReviewRow.asked_by).where(
                FullReviewRow.status == "running",
                or_(FullReviewRow.heartbeat_at.is_(None), FullReviewRow.heartbeat_at < silent),
            )
        )
        return [(review_id, asked_by) for review_id, asked_by in rows]
