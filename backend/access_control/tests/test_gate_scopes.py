"""Combined grants must keep the scope, role and end date of each one."""

from __future__ import annotations

import asyncio
import unittest
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from typing import Any

from fastapi import HTTPException

from access_control.gate_logic import closed_inside, compile_member_gate_sets
from access_control.workspace_guard import (
    assert_document_access,
    require_workspace_admin_access,
    require_workspace_write_access,
)

FOLDERS = [
    {"id": "f_a", "name": "الف", "parentId": None},
    {"id": "f_a1", "name": "الف یک", "parentId": "f_a"},
    {"id": "f_b", "name": "ب", "parentId": None},
]
NOW = datetime.now(timezone.utc)


def grant(target_type: str, target_id: str, role: str = "viewer", effect: str = "allow", hours: int | None = None) -> Any:
    return SimpleNamespace(
        workspace_id="ws",
        target_type=target_type,
        target_id=target_id,
        role=role,
        effect=effect,
        status="accepted",
        expires_at=NOW + timedelta(hours=hours) if hours else None,
    )


def compiled(*grants: Any) -> Any:
    return compile_member_gate_sets(
        workspace_id="ws",
        folders=FOLDERS,
        valid_folder_ids={f["id"] for f in FOLDERS},
        valid_doc_ids={"d1", "d2"},
        grants=list(grants),
        now=NOW,
    )


def may_write(gate: Any, document_id: str, folder_id: str | None) -> bool:
    try:
        assert_document_access(
            gate.role, gate, document_id=document_id, folder_id=folder_id, folders=FOLDERS, write=True
        )
    except HTTPException:
        return False
    return True


class _Session:
    """Returns one workspace and one gate, which is all the guards read."""

    def __init__(self, gate: Any) -> None:
        self.gate = gate

    async def get(self, _model: Any, _key: str) -> Any:
        return SimpleNamespace(id="ws", owner_id="owner", vault_enabled=False)

    async def execute(self, _stmt: Any) -> Any:
        return SimpleNamespace(scalar_one_or_none=lambda: self.gate)


def refused(guard: Any, gate: Any) -> bool:
    try:
        asyncio.run(guard(_Session(gate), "ws", "member"))
    except HTTPException as exc:
        return exc.status_code == 403
    return False


class CombinedGrantTests(unittest.TestCase):
    def test_workspace_access_survives_an_extra_folder_grant(self) -> None:
        gate = compiled(grant("workspace", "ws"), grant("folder", "f_a", "editor"))
        self.assertEqual(gate.allowed_folder_ids, ())
        self.assertTrue(may_write(gate, "d1", "f_a1"))
        self.assertFalse(may_write(gate, "d1", "f_b"))
        self.assertFalse(may_write(gate, "d1", None))

    def test_folder_rule_can_lower_the_workspace_role(self) -> None:
        gate = compiled(grant("workspace", "ws", "editor"), grant("folder", "f_a", "viewer"))
        self.assertFalse(may_write(gate, "d1", "f_a1"))
        self.assertTrue(may_write(gate, "d1", "f_b"))

    def test_each_folder_keeps_its_own_role(self) -> None:
        gate = compiled(grant("folder", "f_a", "viewer"), grant("folder", "f_b", "editor"))
        self.assertFalse(may_write(gate, "d1", "f_a"))
        self.assertTrue(may_write(gate, "d1", "f_b"))

    def test_document_rule_beats_its_folder(self) -> None:
        gate = compiled(grant("folder", "f_a", "viewer"), grant("document", "d1", "editor"))
        self.assertTrue(may_write(gate, "d1", "f_a"))
        self.assertFalse(may_write(gate, "d2", "f_a"))

    def test_gate_ends_with_the_first_grant_to_expire(self) -> None:
        gate = compiled(grant("workspace", "ws"), grant("folder", "f_a", "editor", hours=1))
        self.assertEqual(gate.expires_at, NOW + timedelta(hours=1))

    def test_workspace_deny_removes_everything(self) -> None:
        self.assertIsNone(compiled(grant("folder", "f_a"), grant("workspace", "ws", effect="deny")))


class AdminScopeTests(unittest.TestCase):
    def test_only_a_whole_workspace_admin_manages_access(self) -> None:
        self.assertFalse(refused(require_workspace_admin_access, compiled(grant("workspace", "ws", "admin"))))
        self.assertTrue(refused(require_workspace_admin_access, compiled(grant("folder", "f_a", "admin"))))
        mixed = compiled(grant("workspace", "ws", "viewer"), grant("folder", "f_a", "admin"))
        self.assertTrue(refused(require_workspace_admin_access, mixed))

    def test_folder_editor_is_not_a_workspace_editor(self) -> None:
        mixed = compiled(grant("workspace", "ws", "viewer"), grant("folder", "f_a", "editor"))
        self.assertTrue(refused(require_workspace_write_access, mixed))

    def test_an_editor_of_some_folders_is_not_a_workspace_editor(self) -> None:
        self.assertTrue(refused(require_workspace_write_access, compiled(grant("folder", "f_a", "editor"))))
        self.assertTrue(refused(require_workspace_write_access, compiled(grant("document", "d1", "editor"))))
        self.assertFalse(refused(require_workspace_write_access, compiled(grant("workspace", "ws", "editor"))))


class ClosedPartTests(unittest.TestCase):
    """An admin must not hand over, and a member must not delete, what a deny rule closes to them."""

    def inside(self, gate: Any, target_type: str, target_id: str, document_folders: tuple[str | None, ...] = ()) -> bool:
        return closed_inside(
            gate, FOLDERS, target_type=target_type, target_id=target_id, closed_document_folders=document_folders
        )

    def test_nothing_is_closed_without_a_deny_rule(self) -> None:
        gate = compiled(grant("workspace", "ws", "admin"))
        self.assertFalse(self.inside(gate, "workspace", "ws"))
        self.assertFalse(self.inside(None, "workspace", "ws"))

    def test_any_deny_rule_closes_the_whole_workspace_as_a_target(self) -> None:
        folder = compiled(grant("workspace", "ws", "admin"), grant("folder", "f_a1", effect="deny"))
        document = compiled(grant("workspace", "ws", "admin"), grant("document", "d1", effect="deny"))
        self.assertTrue(self.inside(folder, "workspace", "ws"))
        self.assertTrue(self.inside(document, "workspace", "ws"))

    def test_a_folder_counts_when_it_holds_a_closed_folder(self) -> None:
        gate = compiled(grant("workspace", "ws", "admin"), grant("folder", "f_a1", effect="deny"))
        self.assertTrue(self.inside(gate, "folder", "f_a"))
        self.assertFalse(self.inside(gate, "folder", "f_b"))

    def test_a_folder_counts_when_a_closed_document_sits_anywhere_under_it(self) -> None:
        gate = compiled(grant("workspace", "ws", "admin"), grant("document", "d1", effect="deny"))
        self.assertTrue(self.inside(gate, "folder", "f_a", ("f_a1",)))
        self.assertFalse(self.inside(gate, "folder", "f_b", ("f_a1",)))
        self.assertFalse(self.inside(gate, "folder", "f_b", (None,)))


if __name__ == "__main__":
    unittest.main()
