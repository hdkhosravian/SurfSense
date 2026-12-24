"""Saved conversations: find one, add an exchange, and return it in the shape the interface reads."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime
from typing import Any

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from access_control.workspace_guard import require_workspace_write_access
from db.rls import tenant_session
from db.schema import ResearchThreadRow, WorkspaceRow

DEFAULT_TITLE = "پژوهش جدید"
# What the interface shows again when the conversation is reopened.
_SAVED_ANSWER_FIELDS = (
    "thinkingSummary",
    "citations",
    "engineLabel",
    "queryPlan",
    "abstained",
    "abstentionReason",
    "calculation",
    "listedDocumentIds",
    "numericAudit",
    "numericWarning",
    "graphPaths",
    "hopCount",
)


async def open_thread(session: Any, thread_id: str, workspace: WorkspaceRow) -> ResearchThreadRow:
    """Return the conversation, locked, and create it when it is new. One that is hidden from the member answers 404."""
    await session.execute(
        insert(ResearchThreadRow)
        .values(
            id=thread_id,
            owner_id=workspace.owner_id,
            workspace_id=workspace.id,
            title=DEFAULT_TITLE,
            messages=[],
            source_doc_ids=[],
        )
        .on_conflict_do_nothing()
    )
    # The lock keeps two answers that finish together from overwriting each other.
    row = (
        await session.execute(select(ResearchThreadRow).where(ResearchThreadRow.id == thread_id).with_for_update())
    ).scalar_one_or_none()
    if row is None or row.workspace_id != workspace.id:
        raise HTTPException(status_code=404, detail="گفت‌وگوی پژوهشی یافت نشد.")
    return row


def with_exchange(
    messages: list[dict[str, Any]], question: dict[str, Any], answer: dict[str, Any], *, replace_last: bool
) -> list[dict[str, Any]]:
    """Add a question and its answer. A retry takes the place of the exchange that it repeats."""
    kept = list(messages)
    if replace_last:
        if kept and kept[-1].get("role") == "assistant":
            kept.pop()
        if kept and kept[-1].get("role") == "user" and kept[-1].get("content") == question["content"]:
            question = kept.pop()
    return [*kept, question, answer]


def documents_named(mentions: dict[str, list[str]], result: dict[str, Any]) -> set[str]:
    """The documents an exchange names: the ones it cites and the ones the question mentions.

    A refusal cites nothing, but the question still carries the titles of the documents it mentions, so a
    member who cannot open one of them must not see the conversation either.
    """
    return {*result.get("sourceDocumentIds", []), *mentions.get("mentionedDocIds", [])}


async def save_exchange(
    session_factory: Any,
    uid: str,
    workspace_id: str,
    *,
    thread_id: str | None,
    query: str,
    replace_last: bool,
    mentions: dict[str, list[str]],
    result: dict[str, Any],
) -> bool:
    """Save a question and its answer, creating the conversation when needed. False when the member cannot write there."""
    if not thread_id:
        return False
    now = datetime.now(UTC).isoformat()
    question = {
        "id": f"msg_{uuid.uuid4().hex[:16]}",
        "role": "user",
        "content": query,
        "createdAt": now,
        **mentions,
    }
    answer = {
        "id": f"msg_{uuid.uuid4().hex[:16]}",
        "role": "assistant",
        "content": result["content"],
        "createdAt": now,
        **{key: result[key] for key in _SAVED_ANSWER_FIELDS if result.get(key) is not None},
    }
    async with tenant_session(session_factory, uid) as session:
        try:
            workspace = await require_workspace_write_access(session, workspace_id, uid)
            thread = await open_thread(session, thread_id, workspace)
        except HTTPException:
            return False
        if not thread.messages and thread.title == DEFAULT_TITLE:
            thread.title = query[:48]
        thread.messages = with_exchange(thread.messages or [], question, answer, replace_last=replace_last)
        if thread.source_doc_ids is not None:
            thread.source_doc_ids = sorted({*thread.source_doc_ids, *documents_named(mentions, result)})
    return True


def _citation(hit: dict[str, Any]) -> dict[str, Any]:
    """Old rows hold scores from 0 to 1 and no section."""
    scores = {
        key: round(hit[key] * 100)
        for key in ("score", "lexicalScore", "semanticScore")
        if isinstance(hit.get(key), float) and 0 <= hit[key] <= 1
    }
    return {"section": hit.get("headingPath") or "", "format": "txt", **hit, **scores}


def serialize_thread(thread: ResearchThreadRow) -> dict[str, Any]:
    updated_at = thread.updated_at.isoformat() if thread.updated_at else datetime.now(UTC).isoformat()
    messages = []
    for position, saved in enumerate(thread.messages or []):
        if not isinstance(saved, dict):
            continue
        message = {
            "id": f"{thread.id}_{position}",
            "createdAt": updated_at,
            **saved,
            "content": str(saved.get("content") or ""),
        }
        if isinstance(saved.get("citations"), list):
            message["citations"] = [_citation(hit) for hit in saved["citations"] if isinstance(hit, dict)]
        if "totalNumbersChecked" not in (saved.get("numericAudit") or {}):
            message.pop("numericAudit", None)
        messages.append(message)
    return {
        "id": thread.id,
        "workspaceId": thread.workspace_id,
        "title": thread.title,
        "includeGlobalLibrary": thread.include_global_library,
        "messages": messages,
        "updatedAt": updated_at,
    }
