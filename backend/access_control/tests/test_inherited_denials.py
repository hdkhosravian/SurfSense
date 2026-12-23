"""A file made from a document must stay closed to the people who may not open that document."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Any

from access_control.inherited_denials import denials_to_copy

FOLDERS = [
    {"id": "f_a", "name": "الف", "parentId": None},
    {"id": "f_a1", "name": "الف یک", "parentId": "f_a"},
    {"id": "f_b", "name": "ب", "parentId": None},
]
SOON = datetime.now(timezone.utc) + timedelta(hours=1)


def deny(member: str, target_type: str, target_id: str, expires_at: datetime | None = None) -> Any:
    return SimpleNamespace(member_uid=member, target_type=target_type, target_id=target_id, expires_at=expires_at)


def copied(grants: list[Any], sources: list[tuple[str, str | None]], folder_id: str | None) -> dict[str, Any]:
    return denials_to_copy(grants, folders=FOLDERS, sources=sources, folder_id=folder_id)


def test_a_denied_source_closes_the_new_file() -> None:
    grants = [deny("sara", "document", "doc_1"), deny("ali", "document", "doc_9")]
    assert copied(grants, [("doc_1", None)], None) == {"sara": None}


def test_a_denied_folder_follows_when_the_file_leaves_it() -> None:
    grants = [deny("sara", "folder", "f_a"), deny("ali", "folder", "f_b")]
    assert copied(grants, [("doc_1", "f_a1"), ("doc_2", None)], None) == {"sara": None}


def test_a_folder_rule_that_already_covers_the_file_is_not_repeated() -> None:
    assert copied([deny("sara", "folder", "f_a")], [("doc_1", "f_a1")], "f_a1") == {}


def test_the_longest_rule_wins() -> None:
    grants = [deny("sara", "document", "doc_1", SOON), deny("sara", "document", "doc_2")]
    assert copied(grants, [("doc_1", None), ("doc_2", None)], None) == {"sara": None}
    assert copied(grants[:1], [("doc_1", None)], None) == {"sara": SOON}
