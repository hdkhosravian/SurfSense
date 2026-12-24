"""Say which figure each stored fact is, and keep a register of what each document is."""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0021_ledger"
down_revision = "0020_unknown_sources_closed"
branch_labels = None
depends_on = None

# A member who may edit the workspace and can open the document. The rules on documents apply inside the subquery.
_EDITOR = """
    EXISTS (
        SELECT 1 FROM documents d
        JOIN compiled_member_gates g ON g.workspace_id = d.container_id
        WHERE d.id = {table}.document_id AND d.container_type = 'workspace'
          AND g.member_uid = current_setting('app.current_uid', true)
          AND g.role IN ('editor', 'admin')
          AND (g.expires_at IS NULL OR g.expires_at > now())
    )
"""


def _worker_role_name() -> str:
    raw = os.getenv("POSTGRES_WORKER_USER", "lenz_worker").strip() or "lenz_worker"
    if not re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_]{0,62}", raw):
        raise ValueError(f"Invalid POSTGRES_WORKER_USER identifier: {raw!r}")
    return raw


def upgrade() -> None:
    worker = _worker_role_name()
    op.execute(
        """
        ALTER TABLE extracted_facts
            ADD COLUMN IF NOT EXISTS concept VARCHAR(200) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS part VARCHAR(240) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS stated_period VARCHAR(120) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS period_start DATE,
            ADD COLUMN IF NOT EXISTS period_end DATE,
            ADD COLUMN IF NOT EXISTS basis VARCHAR(16) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS print_step NUMERIC(28, 8),
            ADD COLUMN IF NOT EXISTS row_role VARCHAR(12) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS column_label VARCHAR(240) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS cell VARCHAR(16) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS check_state VARCHAR(12) NOT NULL DEFAULT 'unchecked';
        CREATE INDEX IF NOT EXISTS idx_facts_ledger
            ON extracted_facts (concept, period_end) WHERE period_end IS NOT NULL;

        CREATE TABLE IF NOT EXISTS document_register (
            document_id VARCHAR(128) PRIMARY KEY REFERENCES documents(id) ON DELETE CASCADE,
            owner_id VARCHAR(128) NOT NULL,
            company VARCHAR(240) NOT NULL DEFAULT '',
            basis VARCHAR(16) NOT NULL DEFAULT '',
            audited BOOLEAN,
            issued_on DATE,
            period_start DATE,
            period_end DATE,
            year_end_month INTEGER NOT NULL DEFAULT 12,
            evidence JSONB NOT NULL DEFAULT '{}',
            set_by_person VARCHAR(40)[] NOT NULL DEFAULT '{}',
            unread_count INTEGER NOT NULL DEFAULT 0,
            unread_cells JSONB NOT NULL DEFAULT '[]',
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_document_register_owner_id ON document_register (owner_id);
        ALTER TABLE document_register DROP CONSTRAINT IF EXISTS ck_register_values;
        ALTER TABLE document_register ADD CONSTRAINT ck_register_values
            CHECK (basis IN ('', 'consolidated', 'separate') AND year_end_month BETWEEN 1 AND 12);

        CREATE TABLE IF NOT EXISTS concept_aliases (
            owner_id VARCHAR(128) NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
            name VARCHAR(240) NOT NULL,
            concept VARCHAR(200) NOT NULL,
            PRIMARY KEY (owner_id, name)
        );
        ALTER TABLE concept_aliases ENABLE ROW LEVEL SECURITY;
        ALTER TABLE concept_aliases FORCE ROW LEVEL SECURITY;
        ALTER TABLE document_register ENABLE ROW LEVEL SECURITY;
        ALTER TABLE document_register FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS concept_aliases_rls ON concept_aliases;
        DROP POLICY IF EXISTS document_register_rls ON document_register;
        DROP POLICY IF EXISTS document_register_editor_rls ON document_register;
        DROP POLICY IF EXISTS extracted_facts_editor_rls ON extracted_facts;
        """
    )
    op.execute(
        f"""
        CREATE POLICY concept_aliases_rls ON concept_aliases
            USING (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}')
            WITH CHECK (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}');
        CREATE POLICY document_register_rls ON document_register
            USING (
                owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}'
                OR EXISTS (SELECT 1 FROM documents d WHERE d.id = document_register.document_id)
            )
            WITH CHECK (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}');
        CREATE POLICY document_register_editor_rls ON document_register FOR UPDATE
            USING ({_EDITOR.format(table="document_register")})
            WITH CHECK ({_EDITOR.format(table="document_register")});
        CREATE POLICY extracted_facts_editor_rls ON extracted_facts FOR UPDATE
            USING ({_EDITOR.format(table="extracted_facts")})
            WITH CHECK ({_EDITOR.format(table="extracted_facts")});
        """
    )


def downgrade() -> None:
    op.execute(
        """
        DROP POLICY IF EXISTS extracted_facts_editor_rls ON extracted_facts;
        DROP TABLE IF EXISTS concept_aliases;
        DROP TABLE IF EXISTS document_register;
        DROP INDEX IF EXISTS idx_facts_ledger;
        ALTER TABLE extracted_facts
            DROP COLUMN IF EXISTS concept, DROP COLUMN IF EXISTS part, DROP COLUMN IF EXISTS stated_period,
            DROP COLUMN IF EXISTS period_start, DROP COLUMN IF EXISTS period_end, DROP COLUMN IF EXISTS basis,
            DROP COLUMN IF EXISTS print_step, DROP COLUMN IF EXISTS row_role, DROP COLUMN IF EXISTS column_label,
            DROP COLUMN IF EXISTS cell, DROP COLUMN IF EXISTS check_state;
        """
    )
