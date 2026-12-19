"""Add allowed_document_ids to compiled_member_gates, enforce folder/doc-scoped RLS, and return share-link targets atomically.

Revision ID: 0005_folder_file_rbac_and_share_targets
Revises: 0004_security_rls_fk_and_contracts
Create Date: 2026-12-18
"""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0005_folder_file_rbac_and_share_targets"
down_revision = "0004_security_rls_fk_and_contracts"
branch_labels = None
depends_on = None

_PG_ROLE_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]{0,62}$")


def _worker_role_name() -> str:
    raw = os.environ.get("POSTGRES_WORKER_USER", "lenz_worker").strip() or "lenz_worker"
    if not _PG_ROLE_RE.match(raw):
        raise ValueError(f"Invalid POSTGRES_WORKER_USER identifier: {raw!r}")
    return raw


def upgrade() -> None:
    worker_role = _worker_role_name()

    # 1. Add allowed_document_ids to compiled_member_gates for document-only sharing without widening workspace access.
    op.execute(
        """
        ALTER TABLE compiled_member_gates
            ADD COLUMN IF NOT EXISTS allowed_document_ids VARCHAR(128)[] NOT NULL DEFAULT '{}';
        """
    )

    # 2. Update documents SELECT / INSERT / UPDATE RLS policies to honor allowed_document_ids alongside allowed_folder_ids
    #    with strict deny-overrides-allow precedence.
    op.execute(
        f"""
        DROP POLICY IF EXISTS documents_select_rls ON documents;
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
                              (cardinality(g.allowed_folder_ids) = 0 AND cardinality(g.allowed_document_ids) = 0)
                              OR (documents.folder_id IS NOT NULL AND documents.folder_id = ANY(g.allowed_folder_ids))
                              OR (documents.id = ANY(g.allowed_document_ids))
                          )
                    )
                )
            );

        DROP POLICY IF EXISTS documents_insert_rls ON documents;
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
                              (cardinality(g.allowed_folder_ids) = 0 AND cardinality(g.allowed_document_ids) = 0)
                              OR (documents.folder_id IS NOT NULL AND documents.folder_id = ANY(g.allowed_folder_ids))
                          )
                    )
                )
            );

        DROP POLICY IF EXISTS documents_update_rls ON documents;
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
                          AND (
                              (cardinality(g.allowed_folder_ids) = 0 AND cardinality(g.allowed_document_ids) = 0)
                              OR (documents.folder_id IS NOT NULL AND documents.folder_id = ANY(g.allowed_folder_ids))
                              OR (documents.id = ANY(g.allowed_document_ids))
                          )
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
                          AND NOT (documents.id = ANY(g.denied_document_ids))
                          AND (documents.folder_id IS NULL OR NOT (documents.folder_id = ANY(g.denied_folder_ids)))
                          AND (
                              (cardinality(g.allowed_folder_ids) = 0 AND cardinality(g.allowed_document_ids) = 0)
                              OR (documents.folder_id IS NOT NULL AND documents.folder_id = ANY(g.allowed_folder_ids))
                              OR (documents.id = ANY(g.allowed_document_ids))
                          )
                    )
                )
            );
        """
    )

    # 3. Upgrade redeem_share_link_atomic to return target_type and target_id so folder/document share links
    #    never escalate to workspace-wide access.
    op.execute(
        """
        DROP FUNCTION IF EXISTS redeem_share_link_atomic(text, timestamptz, text, text);
        CREATE OR REPLACE FUNCTION redeem_share_link_atomic(
            p_token_hash text,
            p_now timestamptz,
            p_caller_uid text,
            p_password_hash text DEFAULT NULL
        )
        RETURNS TABLE (
            owner_id text,
            workspace_id text,
            target_type text,
            target_id text,
            role text,
            already_member boolean
        )
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_link share_links%ROWTYPE;
            v_target_type text;
            v_target_id text;
            v_already boolean := false;
            v_existing_role text;
            v_existing_rank integer := 0;
            v_link_rank integer := 0;
        BEGIN
            SELECT * INTO v_link FROM share_links WHERE token_hash = p_token_hash FOR UPDATE;
            IF NOT FOUND OR v_link.revoked THEN
                RETURN;
            END IF;
            IF v_link.expires_at IS NOT NULL AND v_link.expires_at <= p_now THEN
                RETURN;
            END IF;
            IF v_link.password_hash IS NOT NULL AND v_link.password_hash <> COALESCE(p_password_hash, '') THEN
                RAISE EXCEPTION 'INVALID_SHARE_PASSWORD';
            END IF;

            v_target_type := COALESCE(NULLIF(v_link.target_type, ''), 'workspace');
            v_target_id := COALESCE(NULLIF(v_link.target_id, ''), v_link.workspace_id);

            IF v_link.owner_id = p_caller_uid THEN
                v_already := true;
            ELSE
                SELECT g.role INTO v_existing_role
                FROM access_grants g
                WHERE g.owner_id = v_link.owner_id
                  AND g.workspace_id = v_link.workspace_id
                  AND g.member_uid = p_caller_uid
                  AND g.effect = 'allow'
                  AND g.status = 'accepted'
                  AND g.target_type = v_target_type
                  AND g.target_id = v_target_id
                  AND (g.expires_at IS NULL OR g.expires_at > p_now)
                ORDER BY CASE g.role WHEN 'admin' THEN 3 WHEN 'editor' THEN 2 WHEN 'viewer' THEN 1 ELSE 0 END DESC
                LIMIT 1;

                IF v_existing_role IS NOT NULL THEN
                    v_existing_rank := CASE v_existing_role WHEN 'admin' THEN 3 WHEN 'editor' THEN 2 WHEN 'viewer' THEN 1 ELSE 0 END;
                    v_link_rank := CASE v_link.role WHEN 'admin' THEN 3 WHEN 'editor' THEN 2 WHEN 'viewer' THEN 1 ELSE 0 END;
                    IF v_existing_rank >= v_link_rank THEN
                        v_already := true;
                    END IF;
                END IF;
            END IF;

            IF NOT v_already THEN
                IF v_link.used_count >= v_link.max_uses THEN
                    RETURN;
                END IF;
                UPDATE share_links SET used_count = used_count + 1 WHERE token_hash = p_token_hash;
            END IF;

            owner_id := v_link.owner_id;
            workspace_id := v_link.workspace_id;
            target_type := v_target_type;
            target_id := v_target_id;
            role := COALESCE(CASE WHEN v_already THEN v_existing_role ELSE v_link.role END, v_link.role);
            already_member := v_already;
            RETURN NEXT;
        END;
        $$;
        """
    )


def downgrade() -> None:
    op.execute("ALTER TABLE compiled_member_gates DROP COLUMN IF EXISTS allowed_document_ids;")
