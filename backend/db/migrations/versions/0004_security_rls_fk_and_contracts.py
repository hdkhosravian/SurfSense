"""Harden RLS policies, close access_grants privilege escalation, fix collaborator RLS & indexes, add FKs and user_connections.

Revision ID: 0004_security_rls_fk_and_contracts
Revises: 0003_native_auth_rbac_settings_mcp
Create Date: 2026-12-18
"""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0004_security_rls_fk_and_contracts"
down_revision = "0003_native_auth_rbac_settings_mcp"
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

    # 1. Close access_grants privilege escalation: members can SELECT their own grants,
    #    never INSERT/UPDATE/DELETE grants directly (accept/decline goes through SECURITY DEFINER helper).
    op.execute(
        f"""
        DROP POLICY IF EXISTS access_grants_owner_isolation ON access_grants;
        DROP POLICY IF EXISTS access_grants_rls ON access_grants;
        DROP POLICY IF EXISTS access_grants_select_rls ON access_grants;
        DROP POLICY IF EXISTS access_grants_insert_rls ON access_grants;
        DROP POLICY IF EXISTS access_grants_update_rls ON access_grants;
        DROP POLICY IF EXISTS access_grants_delete_rls ON access_grants;

        CREATE POLICY access_grants_select_rls ON access_grants FOR SELECT
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR member_uid = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = access_grants.workspace_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role = 'admin'
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        CREATE POLICY access_grants_insert_rls ON access_grants FOR INSERT
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = access_grants.workspace_id
                      AND g.owner_id = access_grants.owner_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role = 'admin'
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        CREATE POLICY access_grants_update_rls ON access_grants FOR UPDATE
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = access_grants.workspace_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role = 'admin'
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = access_grants.workspace_id
                      AND g.owner_id = access_grants.owner_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role = 'admin'
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        CREATE POLICY access_grants_delete_rls ON access_grants FOR DELETE
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = access_grants.workspace_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role = 'admin'
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        CREATE OR REPLACE FUNCTION respond_to_access_grant(
            p_grant_id text,
            p_caller_uid text,
            p_caller_email text,
            p_decision text
        )
        RETURNS TABLE (
            grant_id text,
            owner_id text,
            workspace_id text,
            role text,
            status text
        )
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_grant access_grants%ROWTYPE;
        BEGIN
            IF p_decision NOT IN ('accepted', 'declined') THEN
                RAISE EXCEPTION 'Invalid grant decision: %', p_decision;
            END IF;

            SELECT * INTO v_grant FROM access_grants WHERE id = p_grant_id FOR UPDATE;
            IF NOT FOUND THEN
                RETURN;
            END IF;

            IF v_grant.member_uid IS DISTINCT FROM p_caller_uid
               AND (v_grant.member_email IS NULL OR lower(v_grant.member_email) <> lower(COALESCE(p_caller_email, ''))) THEN
                RETURN;
            END IF;

            IF p_decision = 'accepted' AND v_grant.expires_at IS NOT NULL AND v_grant.expires_at <= now() THEN
                RAISE EXCEPTION 'GRANT_EXPIRED';
            END IF;

            UPDATE access_grants
            SET status = p_decision,
                member_uid = COALESCE(member_uid, p_caller_uid)
            WHERE id = p_grant_id;

            grant_id := v_grant.id;
            owner_id := v_grant.owner_id;
            workspace_id := v_grant.workspace_id;
            role := v_grant.role;
            status := p_decision;
            RETURN NEXT;
        END;
        $$;
        """
    )

    # 2. Enforce allowed_folder_ids in documents_update_rls (matching documents_select_rls).
    op.execute(
        f"""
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
                              cardinality(g.allowed_folder_ids) = 0
                              OR (documents.folder_id IS NOT NULL AND documents.folder_id = ANY(g.allowed_folder_ids))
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
                          AND (documents.folder_id IS NULL OR NOT (documents.folder_id = ANY(g.denied_folder_ids)))
                          AND (
                              cardinality(g.allowed_folder_ids) = 0
                              OR (documents.folder_id IS NOT NULL AND documents.folder_id = ANY(g.allowed_folder_ids))
                          )
                    )
                )
            );
        """
    )

    # 3. Allow active collaborator editors/admins to enqueue ingestion/blobs/outbox for workspaces they edit,
    #    and allow any active collaborator to read the workspace owner's active embedding_indexes.
    op.execute(
        f"""
        DROP POLICY IF EXISTS storage_blobs_owner_isolation ON storage_blobs;
        DROP POLICY IF EXISTS storage_blobs_rls ON storage_blobs;
        CREATE POLICY storage_blobs_rls ON storage_blobs FOR ALL
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.owner_id = storage_blobs.owner_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role IN ('editor', 'admin')
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.owner_id = storage_blobs.owner_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role IN ('editor', 'admin')
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        DROP POLICY IF EXISTS ingestion_jobs_owner_isolation ON ingestion_jobs;
        DROP POLICY IF EXISTS ingestion_jobs_rls ON ingestion_jobs;
        CREATE POLICY ingestion_jobs_rls ON ingestion_jobs FOR ALL
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM documents d
                    JOIN compiled_member_gates g ON g.workspace_id = d.container_id
                    WHERE d.id = ingestion_jobs.document_id
                      AND d.container_type = 'workspace'
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM documents d
                    JOIN compiled_member_gates g ON g.workspace_id = d.container_id
                    WHERE d.id = ingestion_jobs.document_id
                      AND d.container_type = 'workspace'
                      AND g.owner_id = ingestion_jobs.owner_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role IN ('editor', 'admin')
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        DROP POLICY IF EXISTS vector_sync_outbox_owner_isolation ON vector_sync_outbox;
        DROP POLICY IF EXISTS vector_sync_outbox_rls ON vector_sync_outbox;
        CREATE POLICY vector_sync_outbox_rls ON vector_sync_outbox FOR ALL
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.owner_id = vector_sync_outbox.owner_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role IN ('editor', 'admin')
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        DROP POLICY IF EXISTS embedding_indexes_owner_isolation ON embedding_indexes;
        DROP POLICY IF EXISTS embedding_indexes_rls ON embedding_indexes;
        DROP POLICY IF EXISTS embedding_indexes_select_rls ON embedding_indexes;
        DROP POLICY IF EXISTS embedding_indexes_write_rls ON embedding_indexes;
        CREATE POLICY embedding_indexes_select_rls ON embedding_indexes FOR SELECT
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.owner_id = embedding_indexes.owner_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );
        CREATE POLICY embedding_indexes_write_rls ON embedding_indexes FOR ALL
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            );
        """
    )

    # 4. Fix collided case-insensitive member_email index and remove duplicate indexes from 0001/0003.
    op.execute(
        """
        DROP INDEX IF EXISTS ix_access_grants_member_email;
        CREATE INDEX IF NOT EXISTS ix_access_grants_lower_member_email ON access_grants (lower(member_email));
        DROP INDEX IF EXISTS ix_auth_sessions_user;
        DROP INDEX IF EXISTS ix_auth_sessions_family;
        DROP INDEX IF EXISTS ix_auth_sessions_expires;
        DROP INDEX IF EXISTS ix_egress_host_rules_owner;
        DROP INDEX IF EXISTS ix_job_packs_owner;
        DROP INDEX IF EXISTS ix_mcp_servers_owner;
        DROP INDEX IF EXISTS idx_documents_storage_key;
        """
    )

    # 5. Extend share_links for frontend parity (id, target metadata, optional password_hash) & add user_connections.
    op.execute(
        f"""
        ALTER TABLE share_links ADD COLUMN IF NOT EXISTS id VARCHAR(128);
        ALTER TABLE share_links ADD COLUMN IF NOT EXISTS target_type VARCHAR(32) NOT NULL DEFAULT 'workspace';
        ALTER TABLE share_links ADD COLUMN IF NOT EXISTS target_id VARCHAR(128) NOT NULL DEFAULT '';
        ALTER TABLE share_links ADD COLUMN IF NOT EXISTS target_label VARCHAR(240) NOT NULL DEFAULT 'لینک اشتراکی';
        ALTER TABLE share_links ADD COLUMN IF NOT EXISTS token_preview VARCHAR(32) NOT NULL DEFAULT '';
        ALTER TABLE share_links ADD COLUMN IF NOT EXISTS password_hash VARCHAR(128);
        UPDATE share_links SET id = 'lnk_' || substr(token_hash, 1, 16) WHERE id IS NULL;
        UPDATE share_links SET target_id = workspace_id WHERE target_id = '';
        CREATE UNIQUE INDEX IF NOT EXISTS uq_share_links_id ON share_links (id) WHERE id IS NOT NULL;

        CREATE OR REPLACE FUNCTION redeem_share_link_atomic(
            p_token_hash text,
            p_now timestamptz,
            p_caller_uid text,
            p_password_hash text DEFAULT NULL
        )
        RETURNS TABLE (
            owner_id text,
            workspace_id text,
            role text,
            already_member boolean
        )
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_link share_links%ROWTYPE;
            v_already boolean := false;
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

            IF v_link.owner_id = p_caller_uid THEN
                v_already := true;
            ELSE
                SELECT EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = v_link.workspace_id
                      AND g.member_uid = p_caller_uid
                      AND (g.expires_at IS NULL OR g.expires_at > p_now)
                ) INTO v_already;
            END IF;

            IF NOT v_already THEN
                IF v_link.used_count >= v_link.max_uses THEN
                    RETURN;
                END IF;
                UPDATE share_links SET used_count = used_count + 1 WHERE token_hash = p_token_hash;
            END IF;

            owner_id := v_link.owner_id;
            workspace_id := v_link.workspace_id;
            role := v_link.role;
            already_member := v_already;
            RETURN NEXT;
        END;
        $$;

        CREATE TABLE IF NOT EXISTS user_connections (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
            name VARCHAR(200) NOT NULL,
            kind VARCHAR(48) NOT NULL DEFAULT 'openai-compatible',
            base_url VARCHAR(1024) NOT NULL,
            status VARCHAR(32) NOT NULL DEFAULT 'untested',
            enabled BOOLEAN NOT NULL DEFAULT true,
            models_count INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_user_connections_owner_id ON user_connections (owner_id);
        ALTER TABLE user_connections ENABLE ROW LEVEL SECURITY;
        ALTER TABLE user_connections FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS user_connections_rls ON user_connections;
        CREATE POLICY user_connections_rls ON user_connections FOR ALL
            USING (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker_role}')
            WITH CHECK (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker_role}');
        """
    )

    # 6. Add missing foreign keys idempotently (NOT VALID so legacy rows don't abort migration; enforced on all new writes).
    fk_specs = [
        ("vault_keyrings", "fk_vault_keyrings_owner", "owner_id", "users(uid)", "CASCADE"),
        ("security_audit_events", "fk_security_audit_owner", "owner_id", "users(uid)", "CASCADE"),
        ("storage_blobs", "fk_storage_blobs_owner", "owner_id", "users(uid)", "CASCADE"),
        ("workspaces", "fk_workspaces_owner", "owner_id", "users(uid)", "CASCADE"),
        ("global_libraries", "fk_global_libraries_owner", "owner_id", "users(uid)", "CASCADE"),
        ("documents", "fk_documents_owner", "owner_id", "users(uid)", "CASCADE"),
        ("documents", "fk_documents_storage_blob", "storage_key", "storage_blobs(storage_key)", "SET NULL"),
        ("redline_clauses", "fk_redline_clauses_document", "document_id", "documents(id)", "SET NULL"),
        ("eval_reports", "fk_eval_reports_owner", "owner_id", "users(uid)", "CASCADE"),
        ("eval_reports", "fk_eval_reports_workspace", "workspace_id", "workspaces(id)", "SET NULL"),
        ("access_grants", "fk_access_grants_owner", "owner_id", "users(uid)", "CASCADE"),
        ("share_links", "fk_share_links_owner", "owner_id", "users(uid)", "CASCADE"),
        ("compiled_member_gates", "fk_compiled_gates_owner", "owner_id", "users(uid)", "CASCADE"),
        ("embedding_indexes", "fk_embedding_indexes_owner", "owner_id", "users(uid)", "CASCADE"),
        ("user_settings", "fk_user_settings_owner", "owner_id", "users(uid)", "CASCADE"),
        ("egress_host_rules", "fk_egress_host_rules_owner", "owner_id", "users(uid)", "CASCADE"),
        ("job_packs", "fk_job_packs_owner", "owner_id", "users(uid)", "CASCADE"),
        ("mcp_servers", "fk_mcp_servers_owner", "owner_id", "users(uid)", "CASCADE"),
    ]
    for tbl, cname, col, ref, on_del in fk_specs:
        op.execute(
            f"""
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = '{cname}'
                ) THEN
                    ALTER TABLE {tbl}
                        ADD CONSTRAINT {cname}
                        FOREIGN KEY ({col}) REFERENCES {ref} ON DELETE {on_del}
                        NOT VALID;
                END IF;
            END $$;
            """
        )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS user_connections CASCADE;")
    op.execute("DROP FUNCTION IF EXISTS respond_to_access_grant(text, text, text, text);")
    op.execute("DROP INDEX IF EXISTS ix_access_grants_lower_member_email;")
    op.execute("DROP INDEX IF EXISTS uq_share_links_id;")
