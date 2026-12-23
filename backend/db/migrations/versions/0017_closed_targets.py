"""Keep what a deny rule closes out of two answers that the database gives around row-level security.

`describe_access_grants` names the target of every rule. An admin, or the person a deny rule is about, must
not read the name of the folder or document that the rule closes to them.

`folders_of_documents_closed_to_caller` tells the application where the caller's denied documents sit. The
caller cannot read those rows, and without the answer an admin could share, or a member could delete, a
folder that holds one.
"""

from __future__ import annotations

from alembic import op

revision = "0017_closed_targets"
down_revision = "0016_privileged_functions"
branch_labels = None
depends_on = None

_CALLER = "current_setting('app.current_uid', true)"

_LABEL = """
                CASE a.target_type
                    WHEN 'folder' THEN (
                        SELECT f ->> 'name' FROM jsonb_array_elements(w.folders) f WHERE f ->> 'id' = a.target_id LIMIT 1
                    )
                    WHEN 'document' THEN (SELECT d.title FROM documents d WHERE d.id = a.target_id)
                    ELSE w.name
                END
"""


def _describe(label: str) -> str:
    return f"""
        CREATE OR REPLACE FUNCTION describe_access_grants(p_ids text[])
        RETURNS TABLE (
            grant_id text, owner_name text, owner_email text, member_name text, member_email text,
            workspace_name text, target_label text
        )
        LANGUAGE sql
        STABLE
        SECURITY DEFINER
        SET search_path = public
        AS $$
            SELECT a.id, o.display_name, o.email, m.display_name, m.email, w.name, {label}
            FROM access_grants a
            JOIN users o ON o.uid = a.owner_id
            JOIN workspaces w ON w.id = a.workspace_id
            LEFT JOIN users m ON m.uid = a.member_uid
            WHERE a.id = ANY(p_ids)
              AND (
                  {_CALLER} IN (a.owner_id, a.member_uid)
                  OR EXISTS (
                      SELECT 1 FROM compiled_member_gates g
                      WHERE g.workspace_id = a.workspace_id
                        AND g.member_uid = {_CALLER}
                        AND g.base_role = 'admin'
                        AND (g.expires_at IS NULL OR g.expires_at > now())
                  )
              );
        $$;
    """


def upgrade() -> None:
    op.execute(
        _describe(
            f"""
                CASE WHEN EXISTS (
                    SELECT 1 FROM compiled_member_gates c
                    WHERE c.workspace_id = a.workspace_id
                      AND c.member_uid = {_CALLER}
                      AND (a.target_id = ANY(c.denied_folder_ids) OR a.target_id = ANY(c.denied_document_ids))
                ) THEN NULL ELSE {_LABEL} END
            """
        )
    )
    op.execute(
        f"""
        CREATE OR REPLACE FUNCTION folders_of_documents_closed_to_caller(p_workspace_id text)
        RETURNS SETOF text
        LANGUAGE sql
        STABLE
        SECURITY DEFINER
        SET search_path = public
        AS $$
            SELECT d.folder_id
            FROM compiled_member_gates g
            JOIN documents d ON d.id = ANY(g.denied_document_ids)
            WHERE g.workspace_id = p_workspace_id
              AND g.member_uid = {_CALLER}
              AND d.container_type = 'workspace'
              AND d.container_id = p_workspace_id;
        $$;
        """
    )


def downgrade() -> None:
    op.execute("DROP FUNCTION IF EXISTS folders_of_documents_closed_to_caller(text)")
    op.execute(_describe(_LABEL))
