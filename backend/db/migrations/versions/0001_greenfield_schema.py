"""Greenfield schema, PostgreSQL Row-Level Security (RLS) policies, atomic SECURITY DEFINER helpers, and composite indexes.

Revision ID: 0001_greenfield_schema
Revises:
Create Date: 2026-12-17
"""

from __future__ import annotations

import os
import re

from alembic import op
from db.schema import Base

revision = "0001_greenfield_schema"
down_revision = None
branch_labels = None
depends_on = None

_PG_ROLE_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]{0,62}$")


def _worker_role_name() -> str:
    raw = os.environ.get("POSTGRES_WORKER_USER", "lenz_worker").strip() or "lenz_worker"
    if not _PG_ROLE_RE.match(raw):
        raise ValueError(f"Invalid POSTGRES_WORKER_USER identifier: {raw!r}")
    return raw


_OWNER_ONLY_TABLES = (
    "vault_keyrings",
    "security_audit_events",
    "global_libraries",
    "eval_reports",
    "access_grants",
    "share_links",
    "embedding_indexes",
    "ingestion_jobs",
)

_WORKER_SCOPED_TABLES = (
    "storage_blobs",
    "vector_sync_outbox",
)

_DOC_CHILD_TABLES = (
    "document_sections",
    "document_chunks",
    "extracted_tables",
    "extracted_facts",
)

_WORKSPACE_CHILD_TABLES = (
    "studio_artifacts",
    "redline_clauses",
    "questionnaire_rows",
)

_COLLABORATIVE_TABLES = (
    "workspaces",
    "documents",
    "research_threads",
    "compiled_member_gates",
)


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)
    worker_role = _worker_role_name()

    # Immutable append-only trigger for security_audit_events.
    op.execute(
        """
        CREATE OR REPLACE FUNCTION prevent_audit_mutation() RETURNS trigger AS $$
        BEGIN
            RAISE EXCEPTION 'security_audit_events is append-only and immutable';
        END;
        $$ LANGUAGE plpgsql;

        DROP TRIGGER IF EXISTS trg_security_audit_immutable ON security_audit_events;
        CREATE TRIGGER trg_security_audit_immutable
            BEFORE UPDATE OR DELETE ON security_audit_events
            FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();
        """
    )

    # SECURITY DEFINER helper so non-owner callers can atomically redeem share tokens under FORCE RLS.
    # Rejects owner self-redemption and avoids burning max_uses on duplicate redemption by existing members.
    op.execute(
        """
        DROP FUNCTION IF EXISTS redeem_share_link_atomic(text, timestamptz);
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

            -- Block owner from redeeming their own workspace share link.
            IF v_link.owner_id = p_caller_uid THEN
                RETURN;
            END IF;

            -- Check if caller already has an active workspace allow grant so we don't burn max_uses.
            SELECT g.role INTO v_existing_role
            FROM compiled_member_gates g
            WHERE g.workspace_id = v_link.workspace_id
              AND g.member_uid = p_caller_uid
              AND (g.expires_at IS NULL OR g.expires_at > p_now)
            LIMIT 1;

            IF v_existing_role IS NOT NULL THEN
                owner_id := v_link.owner_id;
                workspace_id := v_link.workspace_id;
                role := v_existing_role;
                already_member := true;
                RETURN NEXT;
                RETURN;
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

    # SECURITY DEFINER helper marking a tenant's blob orphan_pending only when zero documents reference it
    # and the caller owns p_owner_id (or is the background worker role).
    op.execute(
        f"""
        CREATE OR REPLACE FUNCTION mark_blob_orphan_if_unreferenced(
            p_storage_key text,
            p_owner_id text
        )
        RETURNS boolean
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_refs integer;
        BEGIN
            IF current_user <> '{worker_role}'
               AND p_owner_id IS DISTINCT FROM current_setting('app.current_uid', true) THEN
                RAISE EXCEPTION 'forbidden: caller does not match blob owner';
            END IF;

            SELECT COUNT(*) INTO v_refs
            FROM documents d
            WHERE d.storage_key = p_storage_key
              AND d.owner_id = p_owner_id;

            IF v_refs = 0 THEN
                UPDATE storage_blobs sb
                SET status = 'orphan_pending', orphaned_at = now()
                WHERE sb.storage_key = p_storage_key
                  AND sb.owner_id = p_owner_id
                  AND sb.status <> 'orphan_pending';
                RETURN true;
            END IF;
            RETURN false;
        END;
        $$;
        """
    )

    # Strict owner-only RLS tables.
    for table in _OWNER_ONLY_TABLES:
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;")
        op.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY;")
        op.execute(
            f"""
            DROP POLICY IF EXISTS {table}_owner_isolation ON {table};
            CREATE POLICY {table}_owner_isolation ON {table}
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

    # Worker-accessible maintenance tables (outbox drain & 24h blob GC) bound strictly to SQL role identity.
    for table in _WORKER_SCOPED_TABLES:
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;")
        op.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY;")
        op.execute(
            f"""
            DROP POLICY IF EXISTS {table}_owner_isolation ON {table};
            CREATE POLICY {table}_owner_isolation ON {table}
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

    # Collaborative parent tables.
    for table in _COLLABORATIVE_TABLES:
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;")
        op.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY;")

    op.execute(
        f"""
        DROP POLICY IF EXISTS compiled_member_gates_rls ON compiled_member_gates;
        CREATE POLICY compiled_member_gates_rls ON compiled_member_gates
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    member_uid = current_setting('app.current_uid', true)
                    AND (expires_at IS NULL OR expires_at > now())
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            );

        DROP POLICY IF EXISTS workspaces_rls ON workspaces;
        CREATE POLICY workspaces_rls ON workspaces
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = workspaces.id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            );

        DROP POLICY IF EXISTS documents_rls ON documents;
        CREATE POLICY documents_rls ON documents
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = documents.container_id
                          AND g.member_uid = current_setting('app.current_uid', true)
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

        DROP POLICY IF EXISTS research_threads_rls ON research_threads;
        CREATE POLICY research_threads_rls ON research_threads
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = research_threads.workspace_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = research_threads.workspace_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role IN ('editor', 'admin')
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );
        """
    )

    # Collaborative read inheritance on document child tables (chunks, sections, tables, facts).
    for table in _DOC_CHILD_TABLES:
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;")
        op.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY;")
        op.execute(
            f"""
            DROP POLICY IF EXISTS {table}_owner_isolation ON {table};
            DROP POLICY IF EXISTS {table}_collab_rls ON {table};
            CREATE POLICY {table}_collab_rls ON {table}
                USING (
                    owner_id = current_setting('app.current_uid', true)
                    OR current_user = '{worker_role}'
                    OR EXISTS (
                        SELECT 1 FROM documents d
                        WHERE d.id = {table}.document_id
                    )
                )
                WITH CHECK (
                    owner_id = current_setting('app.current_uid', true)
                    OR current_user = '{worker_role}'
                );
            """
        )

    # Collaborative read/editor inheritance on workspace child tables (studio, redline, questionnaires).
    for table in _WORKSPACE_CHILD_TABLES:
        op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;")
        op.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY;")
        op.execute(
            f"""
            DROP POLICY IF EXISTS {table}_owner_isolation ON {table};
            DROP POLICY IF EXISTS {table}_collab_rls ON {table};
            CREATE POLICY {table}_collab_rls ON {table}
                USING (
                    owner_id = current_setting('app.current_uid', true)
                    OR current_user = '{worker_role}'
                    OR EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = {table}.workspace_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                )
                WITH CHECK (
                    owner_id = current_setting('app.current_uid', true)
                    OR current_user = '{worker_role}'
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

    op.execute(
        """
        ALTER TABLE users ENABLE ROW LEVEL SECURITY;
        ALTER TABLE users FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS users_self_rls ON users;
        CREATE POLICY users_self_rls ON users
            USING (uid = current_setting('app.current_uid', true))
            WITH CHECK (uid = current_setting('app.current_uid', true));
        """
    )

    # High-frequency composite & partial operational indexes.
    op.execute(
        """
        CREATE INDEX IF NOT EXISTS idx_documents_container_active
            ON documents (container_type, container_id, is_deleted, updated_at DESC);
        CREATE INDEX IF NOT EXISTS idx_documents_storage_key
            ON documents (storage_key) WHERE storage_key IS NOT NULL;
        CREATE INDEX IF NOT EXISTS idx_chunks_doc_position
            ON document_chunks (document_id, position);
        CREATE INDEX IF NOT EXISTS idx_outbox_pending_poll
            ON vector_sync_outbox (id ASC) WHERE status = 'pending' AND attempts < 5;
        CREATE INDEX IF NOT EXISTS idx_blobs_orphan_gc
            ON storage_blobs (orphaned_at ASC) WHERE status = 'orphan_pending';
        CREATE INDEX IF NOT EXISTS idx_audit_owner_seq
            ON security_audit_events (owner_id, seq DESC);
        """
    )


def downgrade() -> None:
    bind = op.get_bind()
    op.execute("DROP TRIGGER IF EXISTS trg_security_audit_immutable ON security_audit_events;")
    op.execute("DROP FUNCTION IF EXISTS prevent_audit_mutation();")
    op.execute("DROP FUNCTION IF EXISTS redeem_share_link_atomic(text, timestamptz, text);")
    op.execute("DROP FUNCTION IF EXISTS mark_blob_orphan_if_unreferenced(text, text);")
    Base.metadata.drop_all(bind=bind)
