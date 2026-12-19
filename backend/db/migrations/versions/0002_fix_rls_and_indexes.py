"""Split FOR ALL RLS policies into explicit per-command policies, enforce allowed_folder_ids, owner visibility on editor rows, and role upgrade on share-link redemption.

Revision ID: 0002_fix_rls_and_indexes
Revises: 0001_greenfield_schema
Create Date: 2026-12-17
"""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0002_fix_rls_and_indexes"
down_revision = "0001_greenfield_schema"
branch_labels = None
depends_on = None

_PG_ROLE_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]{0,62}$")


def _worker_role_name() -> str:
    raw = os.environ.get("POSTGRES_WORKER_USER", "lenz_worker").strip() or "lenz_worker"
    if not _PG_ROLE_RE.match(raw):
        raise ValueError(f"Invalid POSTGRES_WORKER_USER identifier: {raw!r}")
    return raw


_WORKSPACE_CHILD_TABLES = (
    "research_threads",
    "studio_artifacts",
    "redline_clauses",
    "questionnaire_rows",
)


def upgrade() -> None:
    worker_role = _worker_role_name()

    # 1. Upgrade redeem_share_link_atomic so an existing viewer can upgrade to editor without being blocked as already_member.
    op.execute(
        """
        CREATE OR REPLACE FUNCTION redeem_share_link_atomic(
            p_token_hash text,
            p_now timestamptz,
            p_caller_uid text
        )
        RETURNS TABLE (owner_id text, workspace_id text, role text, already_member boolean)
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_link share_links%ROWTYPE;
            v_existing_role text;
            v_existing_rank integer;
            v_link_rank integer;
        BEGIN
            SELECT * INTO v_link
            FROM share_links sl
            WHERE sl.token_hash = p_token_hash
              AND sl.revoked = false
              AND (sl.expires_at IS NULL OR sl.expires_at > p_now)
            FOR UPDATE;

            IF NOT FOUND THEN
                RETURN;
            END IF;

            IF v_link.owner_id = p_caller_uid THEN
                RETURN;
            END IF;

            SELECT g.role INTO v_existing_role
            FROM compiled_member_gates g
            WHERE g.workspace_id = v_link.workspace_id
              AND g.member_uid = p_caller_uid
              AND (g.expires_at IS NULL OR g.expires_at > p_now)
            LIMIT 1;

            IF v_existing_role IS NOT NULL THEN
                v_existing_rank := CASE v_existing_role
                    WHEN 'admin' THEN 3
                    WHEN 'editor' THEN 2
                    WHEN 'viewer' THEN 1
                    ELSE 0
                END;
                v_link_rank := CASE v_link.role
                    WHEN 'admin' THEN 3
                    WHEN 'editor' THEN 2
                    WHEN 'viewer' THEN 1
                    ELSE 0
                END;
                IF v_existing_rank >= v_link_rank THEN
                    owner_id := v_link.owner_id;
                    workspace_id := v_link.workspace_id;
                    role := v_existing_role;
                    already_member := true;
                    RETURN NEXT;
                    RETURN;
                END IF;
            END IF;

            IF v_link.used_count >= v_link.max_uses THEN
                RETURN;
            END IF;

            UPDATE share_links sl
            SET used_count = sl.used_count + 1
            WHERE sl.token_hash = p_token_hash;

            owner_id := v_link.owner_id;
            workspace_id := v_link.workspace_id;
            role := v_link.role;
            already_member := false;
            RETURN NEXT;
        END;
        $$;
        """
    )

    # 2. Split workspaces FOR ALL into explicit SELECT / INSERT / UPDATE / DELETE policies.
    op.execute(
        f"""
        DROP POLICY IF EXISTS workspaces_rls ON workspaces;
        DROP POLICY IF EXISTS workspaces_select_rls ON workspaces;
        DROP POLICY IF EXISTS workspaces_insert_rls ON workspaces;
        DROP POLICY IF EXISTS workspaces_update_rls ON workspaces;
        DROP POLICY IF EXISTS workspaces_delete_rls ON workspaces;

        CREATE POLICY workspaces_select_rls ON workspaces FOR SELECT
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = workspaces.id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        CREATE POLICY workspaces_insert_rls ON workspaces FOR INSERT
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            );

        CREATE POLICY workspaces_update_rls ON workspaces FOR UPDATE
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            );

        CREATE POLICY workspaces_delete_rls ON workspaces FOR DELETE
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            );
        """
    )

    # 3. Split documents FOR ALL into explicit SELECT / INSERT / UPDATE / DELETE policies
    #    and enforce allowed_folder_ids + workspace owner visibility + owner-only DELETE.
    op.execute(
        f"""
        DROP POLICY IF EXISTS documents_rls ON documents;
        DROP POLICY IF EXISTS documents_select_rls ON documents;
        DROP POLICY IF EXISTS documents_insert_rls ON documents;
        DROP POLICY IF EXISTS documents_update_rls ON documents;
        DROP POLICY IF EXISTS documents_delete_rls ON documents;

        CREATE POLICY documents_select_rls ON documents FOR SELECT
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = documents.container_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                )
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = documents.container_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                          AND NOT (documents.id = ANY(g.denied_document_ids))
                          AND (documents.folder_id IS NULL OR NOT (documents.folder_id = ANY(g.denied_folder_ids)))
                          AND (
                              COALESCE(array_length(g.allowed_folder_ids, 1), 0) = 0
                              OR (documents.folder_id IS NOT NULL AND documents.folder_id = ANY(g.allowed_folder_ids))
                          )
                    )
                )
            );

        CREATE POLICY documents_insert_rls ON documents FOR INSERT
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = documents.container_id
                          AND g.owner_id = documents.owner_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND g.role IN ('editor', 'admin')
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                          AND (documents.folder_id IS NULL OR NOT (documents.folder_id = ANY(g.denied_folder_ids)))
                          AND (
                              COALESCE(array_length(g.allowed_folder_ids, 1), 0) = 0
                              OR (documents.folder_id IS NOT NULL AND documents.folder_id = ANY(g.allowed_folder_ids))
                          )
                    )
                )
            );

        CREATE POLICY documents_update_rls ON documents FOR UPDATE
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = documents.container_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                )
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = documents.container_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND g.role IN ('editor', 'admin')
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                          AND NOT (documents.id = ANY(g.denied_document_ids))
                          AND (documents.folder_id IS NULL OR NOT (documents.folder_id = ANY(g.denied_folder_ids)))
                    )
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = documents.container_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                )
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = documents.container_id
                          AND g.owner_id = documents.owner_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND g.role IN ('editor', 'admin')
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                          AND (documents.folder_id IS NULL OR NOT (documents.folder_id = ANY(g.denied_folder_ids)))
                    )
                )
            );

        CREATE POLICY documents_delete_rls ON documents FOR DELETE
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = documents.container_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                )
            );
        """
    )

    # 4. Split research_threads, studio_artifacts, redline_clauses, questionnaire_rows into explicit per-command policies.
    #    Workspace owners ALWAYS see & manage editor-created rows; viewers can ONLY SELECT, never INSERT/UPDATE/DELETE.
    for table in _WORKSPACE_CHILD_TABLES:
        op.execute(
            f"""
            DROP POLICY IF EXISTS {table}_rls ON {table};
            DROP POLICY IF EXISTS {table}_collab_rls ON {table};
            DROP POLICY IF EXISTS {table}_select_rls ON {table};
            DROP POLICY IF EXISTS {table}_insert_rls ON {table};
            DROP POLICY IF EXISTS {table}_update_rls ON {table};
            DROP POLICY IF EXISTS {table}_delete_rls ON {table};

            CREATE POLICY {table}_select_rls ON {table} FOR SELECT
                USING (
                    owner_id = current_setting('app.current_uid', true)
                    OR current_user = '{worker_role}'
                    OR EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = {table}.workspace_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                    OR EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = {table}.workspace_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                );

            CREATE POLICY {table}_insert_rls ON {table} FOR INSERT
                WITH CHECK (
                    current_user = '{worker_role}'
                    OR EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = {table}.workspace_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                          AND {table}.owner_id = w.owner_id
                    )
                    OR EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = {table}.workspace_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND g.role IN ('editor', 'admin')
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                          AND {table}.owner_id IN (g.owner_id, current_setting('app.current_uid', true))
                    )
                );

            CREATE POLICY {table}_update_rls ON {table} FOR UPDATE
                USING (
                    current_user = '{worker_role}'
                    OR EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = {table}.workspace_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                    OR EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = {table}.workspace_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND g.role IN ('editor', 'admin')
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                )
                WITH CHECK (
                    current_user = '{worker_role}'
                    OR EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = {table}.workspace_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                    OR EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = {table}.workspace_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND g.role IN ('editor', 'admin')
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                );

            CREATE POLICY {table}_delete_rls ON {table} FOR DELETE
                USING (
                    current_user = '{worker_role}'
                    OR EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = {table}.workspace_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                    OR EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = {table}.workspace_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND g.role IN ('editor', 'admin')
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                );
            """
        )

    # 5. Performance indexes for full-workspace math aggregation and member gate lookups.
    op.execute(
        """
        CREATE INDEX IF NOT EXISTS idx_extracted_facts_doc_period
            ON extracted_facts (document_id, period);
        CREATE INDEX IF NOT EXISTS idx_compiled_gates_ws_member
            ON compiled_member_gates (workspace_id, member_uid);
        """
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS idx_compiled_gates_ws_member;")
    op.execute("DROP INDEX IF EXISTS idx_extracted_facts_doc_period;")
