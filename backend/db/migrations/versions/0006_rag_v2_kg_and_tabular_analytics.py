"""Add PostgreSQL-native Knowledge Graph tables (kg_entities, kg_edges, kg_entity_chunks, kg_cross_refs) and tabular analytics columns with strict RLS.

Revision ID: 0006_rag_v2_kg_and_tabular_analytics
Revises: 0005_folder_file_rbac_and_share_targets
Create Date: 2026-12-18
"""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0006_rag_v2_kg_and_tabular_analytics"
down_revision = "0005_folder_file_rbac_and_share_targets"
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

    # 1. Extend extracted_tables & extracted_facts for scale-aware PostgreSQL financial analytics.
    op.execute(
        """
        ALTER TABLE extracted_tables
            ADD COLUMN IF NOT EXISTS scale_factor NUMERIC(18, 4) NOT NULL DEFAULT 1,
            ADD COLUMN IF NOT EXISTS unit_hint VARCHAR(120) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS currency_hint VARCHAR(32) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS row_count INTEGER NOT NULL DEFAULT 0;

        ALTER TABLE extracted_facts
            ADD COLUMN IF NOT EXISTS row_index INTEGER,
            ADD COLUMN IF NOT EXISTS scale_factor NUMERIC(18, 4) NOT NULL DEFAULT 1,
            ADD COLUMN IF NOT EXISTS normalized_value NUMERIC(28, 8),
            ADD COLUMN IF NOT EXISTS raw_value_text VARCHAR(120) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS iso_date VARCHAR(16),
            ADD COLUMN IF NOT EXISTS chunk_id VARCHAR(128);

        UPDATE extracted_facts
        SET normalized_value = numeric_value * scale_factor
        WHERE normalized_value IS NULL;

        CREATE INDEX IF NOT EXISTS idx_extracted_facts_analytics
            ON extracted_facts (document_id, metric, period);
        CREATE INDEX IF NOT EXISTS idx_extracted_facts_table_row
            ON extracted_facts (table_id, row_index)
            WHERE table_id IS NOT NULL;
        """
    )

    # 2. Create PostgreSQL Dual-Node Knowledge Graph tables (HippoRAG 2 + Cross-References).
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS kg_entities (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            container_type VARCHAR(24) NOT NULL DEFAULT 'workspace',
            container_id VARCHAR(128) NOT NULL,
            canonical_name VARCHAR(240) NOT NULL,
            normalized_key VARCHAR(240) NOT NULL,
            entity_type VARCHAR(64) NOT NULL DEFAULT 'concept',
            aliases JSONB NOT NULL DEFAULT '[]'::jsonb,
            domains VARCHAR(64)[] NOT NULL DEFAULT '{{}}',
            description TEXT NOT NULL DEFAULT '',
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );

        CREATE INDEX IF NOT EXISTS idx_kg_entities_owner ON kg_entities (owner_id);
        CREATE INDEX IF NOT EXISTS idx_kg_entities_container_key
            ON kg_entities (container_type, container_id, normalized_key);

        CREATE TABLE IF NOT EXISTS kg_edges (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            document_id VARCHAR(128) NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
            source_entity_id VARCHAR(128) NOT NULL REFERENCES kg_entities(id) ON DELETE CASCADE,
            target_entity_id VARCHAR(128) NOT NULL REFERENCES kg_entities(id) ON DELETE CASCADE,
            relation_type VARCHAR(120) NOT NULL DEFAULT 'related_to',
            evidence_text TEXT NOT NULL DEFAULT '',
            chunk_id VARCHAR(128),
            section_id VARCHAR(128),
            valid_from VARCHAR(32),
            valid_to VARCHAR(32),
            weight NUMERIC(6, 3) NOT NULL DEFAULT 1.000
        );

        CREATE INDEX IF NOT EXISTS idx_kg_edges_doc_src ON kg_edges (document_id, source_entity_id);
        CREATE INDEX IF NOT EXISTS idx_kg_edges_doc_tgt ON kg_edges (document_id, target_entity_id);

        CREATE TABLE IF NOT EXISTS kg_entity_chunks (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            entity_id VARCHAR(128) NOT NULL REFERENCES kg_entities(id) ON DELETE CASCADE,
            document_id VARCHAR(128) NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
            chunk_id VARCHAR(128) NOT NULL,
            section_id VARCHAR(128),
            mention_count INTEGER NOT NULL DEFAULT 1,
            role VARCHAR(64) NOT NULL DEFAULT 'mention'
        );

        CREATE INDEX IF NOT EXISTS idx_kg_entity_chunks_doc_ent ON kg_entity_chunks (document_id, entity_id);
        CREATE INDEX IF NOT EXISTS idx_kg_entity_chunks_chunk ON kg_entity_chunks (chunk_id);

        CREATE TABLE IF NOT EXISTS kg_cross_refs (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            source_document_id VARCHAR(128) NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
            source_chunk_id VARCHAR(128),
            source_section_id VARCHAR(128),
            ref_label VARCHAR(160) NOT NULL,
            ref_type VARCHAR(48) NOT NULL DEFAULT 'clause',
            target_document_id VARCHAR(128),
            target_chunk_id VARCHAR(128),
            target_section_id VARCHAR(128)
        );

        CREATE INDEX IF NOT EXISTS idx_kg_cross_refs_src_doc ON kg_cross_refs (source_document_id, ref_label);

        -- Enforce strict FORCE ROW LEVEL SECURITY matching documents & workspace collaborator gates.
        ALTER TABLE kg_entities ENABLE ROW LEVEL SECURITY;
        ALTER TABLE kg_entities FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS kg_entities_collab_rls ON kg_entities;
        CREATE POLICY kg_entities_collab_rls ON kg_entities
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    container_type = 'workspace'
                    AND EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = kg_entities.container_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            );
        """
    )

    for tbl, doc_col in (
        ("kg_edges", "document_id"),
        ("kg_entity_chunks", "document_id"),
        ("kg_cross_refs", "source_document_id"),
    ):
        op.execute(
            f"""
            ALTER TABLE {tbl} ENABLE ROW LEVEL SECURITY;
            ALTER TABLE {tbl} FORCE ROW LEVEL SECURITY;
            DROP POLICY IF EXISTS {tbl}_collab_rls ON {tbl};
            CREATE POLICY {tbl}_collab_rls ON {tbl}
                USING (
                    owner_id = current_setting('app.current_uid', true)
                    OR current_user = '{worker_role}'
                    OR EXISTS (
                        SELECT 1 FROM documents d
                        WHERE d.id = {tbl}.{doc_col}
                    )
                )
                WITH CHECK (
                    owner_id = current_setting('app.current_uid', true)
                    OR current_user = '{worker_role}'
                );
            """
        )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS kg_cross_refs CASCADE;")
    op.execute("DROP TABLE IF EXISTS kg_entity_chunks CASCADE;")
    op.execute("DROP TABLE IF EXISTS kg_edges CASCADE;")
    op.execute("DROP TABLE IF EXISTS kg_entities CASCADE;")
    op.execute("DROP INDEX IF EXISTS idx_extracted_facts_table_row;")
    op.execute("DROP INDEX IF EXISTS idx_extracted_facts_analytics;")
    op.execute(
        """
        ALTER TABLE extracted_facts
            DROP COLUMN IF EXISTS row_index,
            DROP COLUMN IF EXISTS scale_factor,
            DROP COLUMN IF EXISTS normalized_value,
            DROP COLUMN IF EXISTS raw_value_text,
            DROP COLUMN IF EXISTS iso_date,
            DROP COLUMN IF EXISTS chunk_id;
        ALTER TABLE extracted_tables
            DROP COLUMN IF EXISTS scale_factor,
            DROP COLUMN IF EXISTS unit_hint,
            DROP COLUMN IF EXISTS currency_hint,
            DROP COLUMN IF EXISTS row_count;
        """
    )
