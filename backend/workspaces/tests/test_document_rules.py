"""Folder tree checks, format names and the document shape that the interface reads."""

from __future__ import annotations

import unittest
from datetime import datetime, timezone
from types import SimpleNamespace

from workspaces.document_view import document_status, serialize_document
from workspaces.policy import MAX_FOLDER_DEPTH, canonical_format, evaluate_upload_policy, folder_tree_error


def _folder(fid: str, parent: str | None = None, **extra: object) -> dict:
    return {"id": fid, "name": fid, "parentId": parent, **extra}


class FolderTreeTests(unittest.TestCase):
    def test_accepts_a_sound_tree(self) -> None:
        self.assertIsNone(folder_tree_error([_folder("a"), _folder("b", "a"), _folder("c", "b")]))

    def test_rejects_unsound_trees(self) -> None:
        deep = [_folder("f0")] + [_folder(f"f{i}", f"f{i - 1}") for i in range(1, MAX_FOLDER_DEPTH + 1)]
        for bad in (
            [_folder("a", "b"), _folder("b", "a")],
            [_folder("a", "a")],
            [_folder("a", "missing")],
            [_folder("a"), _folder("a")],
            [_folder(f"f{i}") for i in range(101)],
            [{"id": "a", "name": " ", "parentId": None}],
            [{"id": "a b/../c", "name": "x", "parentId": None}],
            [_folder("a", policy="none")],
            ["a"],
            deep,
        ):
            self.assertIsNotNone(folder_tree_error(bad), bad)


class FormatTests(unittest.TestCase):
    def test_extension_matches_the_name_the_policy_dialog_saves(self) -> None:
        folders = [_folder("a", policy={"allowedFormats": ["markdown", "image"]})]
        for ext, allowed in (("md", True), ("png", True), ("pdf", False)):
            got = evaluate_upload_policy(folders=folders, folder_id="a", file_name="x", fmt=ext, size_bytes=1)
            self.assertEqual(got.allowed, allowed, ext)

    def test_canonical_names(self) -> None:
        self.assertEqual([canonical_format(x) for x in ("TXT", "xls", "note", "jpeg", "")],
                         ["markdown", "xlsx", "note", "image", "markdown"])


class DocumentStatusTests(unittest.TestCase):
    def _job(self, status: str, **extra: object) -> SimpleNamespace:
        return SimpleNamespace(**{"status": status, "progress_pct": 45, "error_message": None, **extra})

    def test_status_follows_the_index_and_the_last_job(self) -> None:
        for state in ("indexed", "lexical_only", "redacted_indexed"):
            self.assertEqual(document_status(state, None)[0], "ready")
        self.assertEqual(document_status("queued", self._job("running")), ("indexing", 45, None))
        self.assertEqual(document_status("queued", self._job("failed", error_message="خطا")), ("failed", 0, "خطا"))
        # A document nobody is working on must not show a spinner for ever.
        self.assertEqual(document_status("pending", None)[0], "failed")

    def test_a_list_item_has_every_field_the_interface_reads_without_asking(self) -> None:
        now = datetime(2026, 1, 1, tzinfo=timezone.utc)
        doc = SimpleNamespace(
            id="d", title="ت", format="md", size_bytes=3, folder_id=None, folder_path=None, summary="",
            container_type="workspace", is_deleted=True, deleted_at=now, original_folder_id="f", original_folder_path="ف",
            is_superseded=False, superseded_by_doc_id=None, supersedes_doc_id=None, vector_indexing_state="indexed",
            is_redacted_for_server=False, triage_report=None, metadata_json={"chunkCount": 7, "sectionCount": 2},
            prevent_delete=True, source_url=None, content_sha256=None, domain_key="legal",
            subject_ref="", custom_tags=[], default_shared_to_workspaces=True, created_at=now, updated_at=now,
        )
        out = serialize_document(doc, None)
        self.assertEqual((out["status"], out["chunks"], out["chunkCount"], out["format"]), ("ready", [], 7, "markdown"))
        self.assertEqual((out["preventDelete"], out["originalFolderId"]), (True, "f"))
        self.assertTrue(out["deletedAt"])


if __name__ == "__main__":
    unittest.main()
