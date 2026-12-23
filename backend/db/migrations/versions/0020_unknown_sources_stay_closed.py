"""Hide saved content with unknown sources from members.

Such a row may quote any document, including the owner's private library, so only the owner reads it.
"""

from __future__ import annotations

from alembic import op

revision = "0020_unknown_sources_closed"
down_revision = "0019_drop_unused_blob_flag"
branch_labels = None
depends_on = None

_TABLES = ("research_threads", "studio_artifacts", "redline_clauses", "questionnaire_rows")
_MY_GATE = """
    SELECT 1 FROM compiled_member_gates g
    WHERE g.workspace_id = {table}.workspace_id
      AND g.member_uid = current_setting('app.current_uid', true)
      AND (g.expires_at IS NULL OR g.expires_at > now())
"""
_LIMITED = """
    AND cardinality(g.allowed_folder_ids) + cardinality(g.allowed_document_ids)
        + cardinality(g.denied_folder_ids) + cardinality(g.denied_document_ids) > 0
"""
# The rules on documents apply inside the subquery, so a source that the member cannot open is missing there.
_ALL_OPEN = """
    source_doc_ids IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM unnest(source_doc_ids) AS s(id)
        WHERE NOT EXISTS (SELECT 1 FROM documents d WHERE d.id = s.id)
    )
"""


def _policy(table: str, using: str) -> None:
    op.execute(f"DROP POLICY IF EXISTS {table}_sources_select_rls ON {table}")
    op.execute(f"CREATE POLICY {table}_sources_select_rls ON {table} AS RESTRICTIVE FOR SELECT USING ({using})")


def upgrade() -> None:
    for table in _TABLES:
        _policy(table, f"NOT EXISTS ({_MY_GATE.format(table=table)}) OR ({_ALL_OPEN})")


def downgrade() -> None:
    for table in _TABLES:
        gate = _MY_GATE.format(table=table)
        _policy(
            table,
            f"NOT EXISTS ({gate}) OR ({_ALL_OPEN}) OR (source_doc_ids IS NULL AND NOT EXISTS ({gate} {_LIMITED}))",
        )
