"""Keep the number, the parties, the dates and the amount of a contract, and which document changes which."""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0023_contract_register"
down_revision = "0022_calculation_runs"
branch_labels = None
depends_on = None

_EDITOR = """
    EXISTS (
        SELECT 1 FROM documents d
        JOIN compiled_member_gates g ON g.workspace_id = d.container_id
        WHERE d.id = document_links.document_id AND d.container_type = 'workspace'
          AND d.owner_id = document_links.owner_id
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
        ALTER TABLE document_register
            ADD COLUMN IF NOT EXISTS kind VARCHAR(24) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS number VARCHAR(120) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS number_key VARCHAR(160) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS parties VARCHAR(240)[] NOT NULL DEFAULT '{}',
            ADD COLUMN IF NOT EXISTS signed_on DATE,
            ADD COLUMN IF NOT EXISTS starts_on DATE,
            ADD COLUMN IF NOT EXISTS ends_on DATE,
            ADD COLUMN IF NOT EXISTS amount NUMERIC(28, 2),
            ADD COLUMN IF NOT EXISTS currency VARCHAR(8) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS refused_fields VARCHAR(40)[] NOT NULL DEFAULT '{}';
        CREATE INDEX IF NOT EXISTS ix_document_register_number_key
            ON document_register (owner_id, number_key) WHERE number_key <> '';

        CREATE TABLE IF NOT EXISTS document_links (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            document_id VARCHAR(128) NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
            changes_id VARCHAR(128) REFERENCES documents(id) ON DELETE SET NULL,
            number VARCHAR(120) NOT NULL DEFAULT '',
            number_key VARCHAR(160) NOT NULL DEFAULT '',
            kind VARCHAR(12) NOT NULL,
            clause VARCHAR(120) NOT NULL DEFAULT '',
            quote TEXT NOT NULL DEFAULT '',
            state VARCHAR(12) NOT NULL DEFAULT 'proposed',
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_document_links_document_id ON document_links (document_id);
        CREATE INDEX IF NOT EXISTS ix_document_links_changes_id ON document_links (changes_id);
        CREATE INDEX IF NOT EXISTS ix_document_links_owner_id ON document_links (owner_id);
        ALTER TABLE document_links DROP CONSTRAINT IF EXISTS ck_document_links_values;
        ALTER TABLE document_links ADD CONSTRAINT ck_document_links_values
            CHECK (kind IN ('amends', 'replaces', 'repeals') AND state IN ('proposed', 'confirmed', 'rejected'));
        ALTER TABLE document_links ENABLE ROW LEVEL SECURITY;
        ALTER TABLE document_links FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS document_links_rls ON document_links;
        DROP POLICY IF EXISTS document_links_editor_rls ON document_links;
        DROP POLICY IF EXISTS document_links_add_rls ON document_links;
        """
    )
    op.execute(
        f"""
        -- A link names two documents, so a member sees it only when both are open to the member.
        CREATE POLICY document_links_rls ON document_links
            USING (
                owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}'
                OR (
                    EXISTS (SELECT 1 FROM documents d WHERE d.id = document_links.document_id)
                    AND (changes_id IS NULL OR EXISTS (SELECT 1 FROM documents d WHERE d.id = document_links.changes_id))
                )
            )
            WITH CHECK (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker}');
        CREATE POLICY document_links_editor_rls ON document_links FOR UPDATE
            USING ({_EDITOR}) WITH CHECK ({_EDITOR});
        CREATE POLICY document_links_add_rls ON document_links FOR INSERT WITH CHECK ({_EDITOR});
        """
    )


def downgrade() -> None:
    op.execute(
        """
        DROP TABLE IF EXISTS document_links;
        DROP INDEX IF EXISTS ix_document_register_number_key;
        ALTER TABLE document_register
            DROP COLUMN IF EXISTS kind, DROP COLUMN IF EXISTS number, DROP COLUMN IF EXISTS number_key,
            DROP COLUMN IF EXISTS parties, DROP COLUMN IF EXISTS signed_on, DROP COLUMN IF EXISTS starts_on,
            DROP COLUMN IF EXISTS ends_on, DROP COLUMN IF EXISTS amount, DROP COLUMN IF EXISTS currency,
            DROP COLUMN IF EXISTS refused_fields;
        """
    )
