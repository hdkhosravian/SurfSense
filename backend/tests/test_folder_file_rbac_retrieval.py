"""Unit tests for directory tree policy inheritance, folder/file RBAC gates, and scoped retrieval filters."""

from __future__ import annotations

import json
import unittest
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

from access_control.gate_logic import (
    compile_member_gate_sets,
    is_document_accessible,
    is_folder_accessible,
)
from qdrant_store.filters import SearchScopeFilter, build_filter_spec
from research.scope_parser import parse_container_scope
from workspaces.policy import (
    evaluate_folder_mutation_policy,
    evaluate_upload_policy,
    expand_descendant_folder_ids,
    folder_ancestors,
    folder_depth,
    resolve_effective_folder_policy,
    subtree_max_relative_depth,
)


def _grant(
    *,
    target_type: str,
    target_id: str,
    effect: str = "allow",
    role: str = "editor",
    status: str = "accepted",
    workspace_id: str = "ws_1",
    expires_at: datetime | None = None,
) -> SimpleNamespace:
    return SimpleNamespace(
        workspace_id=workspace_id,
        target_type=target_type,
        target_id=target_id,
        effect=effect,
        role=role,
        status=status,
        expires_at=expires_at,
    )


class DirectoryPolicyAndTreeTests(unittest.TestCase):
    def setUp(self) -> None:
        self.folders = [
            {
                "id": "f_root",
                "name": "حقوقی",
                "parentId": None,
                "allowUploads": True,
                "policy": {
                    "readOnly": False,
                    "preventDelete": True,
                    "allowedFormats": ["pdf", "docx", "xlsx"],
                    "maxFileSizeMb": 10,
                    "maxFiles": 2,
                    "maxTotalSizeMb": 15,
                    "defaultSharedToWorkspaces": False,
                    "inheritPoliciesToChildren": True,
                },
            },
            {
                "id": "f_child",
                "name": "قراردادهای ۱۴۰۴",
                "parentId": "f_root",
                "allowUploads": True,
                "policy": {
                    "allowedFormats": ["pdf", "csv"],
                    "maxFileSizeMb": 5,
                    "inheritPoliciesToChildren": True,
                },
            },
            {
                "id": "f_grandchild",
                "name": "محرمانه",
                "parentId": "f_child",
                "allowUploads": True,
                "policy": {"readOnly": True},
            },
            {
                "id": "f_no_inherit_parent",
                "name": "والد بدون وراثت",
                "parentId": None,
                "allowUploads": True,
                "policy": {
                    "readOnly": True,
                    "preventDelete": True,
                    "inheritPoliciesToChildren": False,
                },
            },
            {
                "id": "f_no_inherit_child",
                "name": "فرزند آزاد",
                "parentId": "f_no_inherit_parent",
                "allowUploads": True,
                "policy": {},
            },
        ]

    def test_hierarchy_depth_ancestors_and_descendant_expansion(self) -> None:
        ancs, fpath = folder_ancestors(self.folders, "f_grandchild")
        self.assertEqual(ancs, ["f_child", "f_root"])
        self.assertEqual(fpath, "حقوقی / قراردادهای ۱۴۰۴ / محرمانه")
        self.assertEqual(folder_depth(self.folders, "f_grandchild"), 3)
        self.assertEqual(subtree_max_relative_depth(self.folders, "f_root"), 2)
        self.assertEqual(
            expand_descendant_folder_ids(self.folders, ["f_root"]),
            ["f_child", "f_grandchild", "f_root"],
        )

    def test_inherited_policy_strictest_wins(self) -> None:
        eff = resolve_effective_folder_policy(self.folders, "f_child")
        self.assertTrue(eff.prevent_delete)
        self.assertFalse(eff.default_shared_to_workspaces)
        self.assertEqual(eff.allowed_formats, ("pdf",))
        self.assertEqual(eff.max_file_size_mb, 5.0)
        self.assertEqual(eff.max_files, 2)
        self.assertEqual(eff.inherited_from_folder_name, "حقوقی")

        # Parent with inheritPoliciesToChildren=False does NOT lock child.
        eff_free = resolve_effective_folder_policy(self.folders, "f_no_inherit_child")
        self.assertFalse(eff_free.read_only)
        self.assertFalse(eff_free.prevent_delete)

    def test_upload_and_mutation_policies_enforce_inherited_limits(self) -> None:
        # Format intersection: only pdf allowed in f_child.
        bad_fmt = evaluate_upload_policy(
            folders=self.folders,
            folder_id="f_child",
            file_name="contract.docx",
            fmt="docx",
            size_bytes=1024,
        )
        self.assertFalse(bad_fmt.allowed)
        self.assertEqual(bad_fmt.code, "FORMAT_NOT_ALLOWED")

        # Subtree maxFiles=2 inherited from f_root blocks 3rd file uploaded into f_child.
        too_many = evaluate_upload_policy(
            folders=self.folders,
            folder_id="f_child",
            file_name="third.pdf",
            fmt="pdf",
            size_bytes=1024,
            existing_docs=[("f_root", 1000), ("f_child", 1000)],
        )
        self.assertFalse(too_many.allowed)
        self.assertEqual(too_many.code, "FOLDER_FILE_LIMIT_EXCEEDED")

        # Read-only grandchild blocks upload and edit.
        ro_upload = evaluate_upload_policy(
            folders=self.folders,
            folder_id="f_grandchild",
            file_name="ok.pdf",
            fmt="pdf",
            size_bytes=512,
        )
        self.assertFalse(ro_upload.allowed)
        self.assertEqual(ro_upload.code, "DIRECTORY_READ_ONLY")

        # Legal Hold inherited from f_root blocks deleting f_child.
        del_blocked = evaluate_folder_mutation_policy(
            folders=self.folders,
            folder_id="f_child",
            action="delete",
        )
        self.assertFalse(del_blocked.allowed)
        self.assertEqual(del_blocked.code, "LEGAL_HOLD_ACTIVE")


class FolderAndFileRbacGateTests(unittest.TestCase):
    def setUp(self) -> None:
        self.folders = [
            {"id": "f_parent", "name": "عمومی", "parentId": None},
            {"id": "f_sub_ok", "name": "تاییدشده", "parentId": "f_parent"},
            {"id": "f_sub_secret", "name": "محرمانه", "parentId": "f_parent"},
            {"id": "f_other", "name": "سایر", "parentId": None},
        ]
        self.valid_folders = {f["id"] for f in self.folders}
        self.valid_docs = {"d_pub", "d_secret", "d_single"}

    def test_folder_allow_with_subfolder_deny_overrides_allow(self) -> None:
        gate = compile_member_gate_sets(
            workspace_id="ws_1",
            folders=self.folders,
            valid_folder_ids=self.valid_folders,
            valid_doc_ids=self.valid_docs,
            grants=[
                _grant(target_type="folder", target_id="f_parent", effect="allow", role="editor"),
                _grant(target_type="folder", target_id="f_sub_secret", effect="deny", role="viewer"),
            ],
        )
        self.assertIsNotNone(gate)
        assert gate is not None
        self.assertEqual(gate.role, "editor")
        self.assertIn("f_parent", gate.allowed_folder_ids)
        self.assertIn("f_sub_ok", gate.allowed_folder_ids)
        self.assertNotIn("f_sub_secret", gate.allowed_folder_ids)
        self.assertIn("f_sub_secret", gate.denied_folder_ids)

        self.assertTrue(is_folder_accessible(gate, "f_sub_ok", ["f_parent"]))
        self.assertFalse(is_folder_accessible(gate, "f_sub_secret", ["f_parent"]))
        self.assertFalse(is_folder_accessible(gate, "f_other", []))
        self.assertFalse(is_folder_accessible(gate, None, []))
        self.assertTrue(is_document_accessible(gate, "d_pub", "f_sub_ok", ["f_parent"]))
        self.assertFalse(is_document_accessible(gate, "d_secret", "f_sub_secret", ["f_parent"]))

    def test_document_only_grant_and_deny_precedence(self) -> None:
        gate = compile_member_gate_sets(
            workspace_id="ws_1",
            folders=self.folders,
            valid_folder_ids=self.valid_folders,
            valid_doc_ids=self.valid_docs,
            grants=[
                _grant(target_type="document", target_id="d_single", effect="allow", role="viewer"),
            ],
        )
        self.assertIsNotNone(gate)
        assert gate is not None
        self.assertEqual(gate.allowed_document_ids, ("d_single",))
        self.assertEqual(gate.allowed_folder_ids, ())
        self.assertTrue(is_document_accessible(gate, "d_single", "f_other", []))
        self.assertFalse(is_document_accessible(gate, "d_pub", "f_other", []))
        self.assertFalse(is_folder_accessible(gate, "f_other", []))

        # Explicit deny on the only granted doc revokes the entire gate.
        revoked = compile_member_gate_sets(
            workspace_id="ws_1",
            folders=self.folders,
            valid_folder_ids=self.valid_folders,
            valid_doc_ids=self.valid_docs,
            grants=[
                _grant(target_type="document", target_id="d_single", effect="allow", role="viewer"),
                _grant(target_type="document", target_id="d_single", effect="deny", role="viewer"),
            ],
        )
        self.assertIsNone(revoked)

    def test_expired_and_pending_grants_ignored(self) -> None:
        past = datetime.now(timezone.utc) - timedelta(hours=1)
        gate = compile_member_gate_sets(
            workspace_id="ws_1",
            folders=self.folders,
            valid_folder_ids=self.valid_folders,
            valid_doc_ids=self.valid_docs,
            grants=[
                _grant(target_type="workspace", target_id="ws_1", expires_at=past),
                _grant(target_type="workspace", target_id="ws_1", status="pending"),
            ],
        )
        self.assertIsNone(gate)


class ScopedRetrievalFilterTests(unittest.TestCase):
    def test_parse_container_scope_expands_subtrees_and_detects_empty(self) -> None:
        folders = [
            {"id": "f1", "name": "A", "parentId": None},
            {"id": "f1_sub", "name": "A1", "parentId": "f1"},
            {"id": "f2", "name": "B", "parentId": None},
        ]
        parsed = parse_container_scope(
            {
                "all": False,
                "folderIds": ["f1"],
                "excludedFolderIds": ["f2"],
                "documentIds": ["d9"],
                "excludedDocumentIds": ["d0"],
            },
            folders,
        )
        self.assertFalse(parsed.scope_all)
        self.assertFalse(parsed.is_empty)
        self.assertEqual(parsed.folder_ids, ("f1", "f1_sub"))
        self.assertEqual(parsed.excluded_folder_ids, ("f2",))
        self.assertEqual(parsed.doc_ids, ("d9",))
        self.assertEqual(parsed.excluded_doc_ids, ("d0",))

        empty = parse_container_scope({"all": False, "folderIds": [], "documentIds": []}, folders)
        self.assertTrue(empty.is_empty)

    def test_qdrant_filter_compiles_workspace_global_scope_and_doc_rbac(self) -> None:
        scope = SearchScopeFilter(
            owner_id="owner_1",
            global_owner_id="collab_2",
            workspace_id="ws_1",
            include_global_library=True,
            rbac_allowed_doc_ids=("d_shared",),
            denied_folder_ids=("f_secret",),
            denied_doc_ids=("d_blocked",),
            workspace_scope_all=False,
            workspace_scope_folder_ids=("f_legal",),
            workspace_excluded_doc_ids=("d_draft",),
            global_scope_all=False,
            global_scope_folder_ids=("gf_laws",),
        )
        spec = build_filter_spec(scope)
        serialized = json.dumps(spec, ensure_ascii=False)
        self.assertIn("d_shared", serialized)
        self.assertIn("f_legal", serialized)
        self.assertIn("d_draft", serialized)
        self.assertIn("gf_laws", serialized)
        self.assertIn("collab_2", serialized)
        self.assertIn("must_not", spec)
        self.assertIn("f_secret", json.dumps(spec["must_not"]))
        self.assertIn("d_blocked", json.dumps(spec["must_not"]))

    def test_qdrant_filter_empty_scopes_fail_closed(self) -> None:
        scope = SearchScopeFilter(
            owner_id="owner_1",
            workspace_id="ws_1",
            include_global_library=False,
            workspace_scope_all=False,
            workspace_scope_folder_ids=(),
            workspace_scope_doc_ids=(),
        )
        spec = build_filter_spec(scope)
        self.assertIn("__empty_scope__", json.dumps(spec))


if __name__ == "__main__":
    unittest.main()
