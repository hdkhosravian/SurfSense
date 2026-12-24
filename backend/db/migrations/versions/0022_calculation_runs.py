"""Keep every calculation with its request, its result and its sources, so that it can be repeated."""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0022_calculation_runs"
down_revision = "0021_ledger"
branch_labels = None
depends_on = None

_MY_GATE = """
    SELECT 1 FROM compiled_member_gates g
    WHERE g.workspace_id = calculation_runs.workspace_id
      AND g.member_uid = current_setting('app.current_uid', true)
      AND (g.expires_at IS NULL OR g.expires_at > now())
"""


def _worker_role_name() -> str:
    raw = os.getenv("POSTGRES_WORKER_USER", "lenz_worker").strip() or "lenz_worker"
    if not re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_]{0,62}", raw):
        raise ValueError(f"Invalid POSTGRES_WORKER_USER identifier: {raw!r}")
    return raw


def upgrade() -> None:
    worker = _worker_role_name()
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS calculation_runs (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            workspace_id VARCHAR(128) NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
            source_doc_ids VARCHAR(128)[],
            asked_by VARCHAR(128) NOT NULL,
            question TEXT NOT NULL,
            request JSONB NOT NULL,
            status VARCHAR(16) NOT NULL,
            result JSONB NOT NULL,
            document_ids VARCHAR(128)[] NOT NULL DEFAULT '{{}}',
            created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_calculation_runs_owner_id ON calculation_runs (owner_id);
        CREATE INDEX IF NOT EXISTS ix_calculation_runs_workspace_id ON calculation_runs (workspace_id);
        ALTER TABLE calculation_runs ENABLE ROW LEVEL SECURITY;
        ALTER TABLE calculation_runs FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS calculation_runs_select_rls ON calculation_runs;
        DROP POLICY IF EXISTS calculation_runs_insert_rls ON calculation_runs;
        DROP POLICY IF EXISTS calculation_runs_sources_rls ON calculation_runs;
        CREATE POLICY calculation_runs_select_rls ON calculation_runs FOR SELECT
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker}'
                OR EXISTS ({_MY_GATE})
            );
        -- A reader may ask too, so the run is written for every member. Nobody changes a run afterwards.
        CREATE POLICY calculation_runs_insert_rls ON calculation_runs FOR INSERT
            WITH CHECK (
                asked_by = current_setting('app.current_uid', true)
                AND (
                    EXISTS (
                        SELECT 1 FROM workspaces w
                        WHERE w.id = calculation_runs.workspace_id AND w.owner_id = calculation_runs.owner_id
                          AND w.owner_id = current_setting('app.current_uid', true)
                    )
                    OR EXISTS ({_MY_GATE} AND g.owner_id = calculation_runs.owner_id)
                )
            );
        CREATE POLICY calculation_runs_sources_rls ON calculation_runs AS RESTRICTIVE FOR SELECT
            USING (
                NOT EXISTS ({_MY_GATE})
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
    op.execute("DROP TABLE IF EXISTS calculation_runs")
