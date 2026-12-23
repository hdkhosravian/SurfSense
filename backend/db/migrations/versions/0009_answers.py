"""Record the source documents of saved conversations, reviews and questionnaire rows."""

from __future__ import annotations

from alembic import op

revision = "0009_answers"
down_revision = "0008_identity_access"
branch_labels = None
depends_on = None

_TABLES = ("research_threads", "studio_artifacts", "redline_clauses", "questionnaire_rows")
_MY_GATE = """
    SELECT 1 FROM compiled_member_gates g
    WHERE g.workspace_id = {table}.workspace_id
      AND g.member_uid = current_setting('app.current_uid', true)
      AND (g.expires_at IS NULL OR g.expires_at > now())
"""


def upgrade() -> None:
    # NULL means that the sources are unknown; a member with limited access does not see such a row.
    op.execute(
        """
        ALTER TABLE research_threads
            ADD COLUMN IF NOT EXISTS include_global_library BOOLEAN,
            ADD COLUMN IF NOT EXISTS source_doc_ids VARCHAR(128)[];
        ALTER TABLE redline_clauses ADD COLUMN IF NOT EXISTS source_doc_ids VARCHAR(128)[];
        ALTER TABLE questionnaire_rows ADD COLUMN IF NOT EXISTS source_doc_ids VARCHAR(128)[];

        -- FORCE hides every row from the table owner too, and the updates below would then change nothing.
        ALTER TABLE research_threads NO FORCE ROW LEVEL SECURITY;
        ALTER TABLE redline_clauses NO FORCE ROW LEVEL SECURITY;

        UPDATE research_threads t
        SET source_doc_ids = COALESCE(
            (
                SELECT array_agg(DISTINCT c ->> 'documentId')
                FROM jsonb_array_elements(t.messages) AS m,
                     jsonb_array_elements(
                         CASE WHEN jsonb_typeof(m -> 'citations') = 'array' THEN m -> 'citations' ELSE '[]'::jsonb END
                     ) AS c
                WHERE c ->> 'documentId' IS NOT NULL
            ),
            '{}'
        )
        WHERE jsonb_typeof(t.messages) = 'array';

        UPDATE redline_clauses SET source_doc_ids = ARRAY[document_id] WHERE document_id IS NOT NULL;

        ALTER TABLE research_threads FORCE ROW LEVEL SECURITY;
        ALTER TABLE redline_clauses FORCE ROW LEVEL SECURITY;
        """
    )
    for table in _TABLES:
        gate = _MY_GATE.format(table=table)
        # The rules on documents apply inside the subquery, so a source that the member cannot open is missing there.
        op.execute(
            f"""
            CREATE POLICY {table}_member_select_rls ON {table} FOR SELECT USING (EXISTS ({gate}));
            CREATE POLICY {table}_sources_select_rls ON {table} AS RESTRICTIVE FOR SELECT
                USING (
                    NOT EXISTS (
                        {gate}
                        AND (
                            cardinality(g.allowed_folder_ids) + cardinality(g.allowed_document_ids)
                            + cardinality(g.denied_folder_ids) + cardinality(g.denied_document_ids) > 0
                        )
                    )
                    OR (
                        source_doc_ids IS NOT NULL
                        AND NOT EXISTS (
                            SELECT 1 FROM unnest(source_doc_ids) AS s(id)
                            WHERE NOT EXISTS (SELECT 1 FROM documents d WHERE d.id = s.id)
                        )
                    )
                );
            """
        )


def downgrade() -> None:
    for table in _TABLES:
        op.execute(
            f"""
            DROP POLICY IF EXISTS {table}_member_select_rls ON {table};
            DROP POLICY IF EXISTS {table}_sources_select_rls ON {table};
            """
        )
    op.execute(
        """
        ALTER TABLE research_threads
            DROP COLUMN IF EXISTS include_global_library,
            DROP COLUMN IF EXISTS source_doc_ids;
        ALTER TABLE redline_clauses DROP COLUMN IF EXISTS source_doc_ids;
        ALTER TABLE questionnaire_rows DROP COLUMN IF EXISTS source_doc_ids;
        """
    )
