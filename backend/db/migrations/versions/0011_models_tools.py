"""Repairs to model settings, packs and tools."""

from __future__ import annotations

from alembic import op

revision = "0011_models_tools"
down_revision = "0010_documents"
branch_labels = None
depends_on = None

_CALLER = "current_setting('app.current_uid', true)"


def _collaborator_of(table: str) -> str:
    return f"""EXISTS (
        SELECT 1 FROM compiled_member_gates g
        WHERE g.owner_id = {table}.owner_id AND g.member_uid = {_CALLER}
          AND (g.expires_at IS NULL OR g.expires_at > now())
    )"""


def upgrade() -> None:
    # An index is filled in the background, so it needs its own model address and a visible state.
    op.execute(
        """
        ALTER TABLE embedding_indexes
            ADD COLUMN IF NOT EXISTS label VARCHAR(200) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS base_url VARCHAR(1024) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS send_dimensions_param BOOLEAN NOT NULL DEFAULT true,
            ADD COLUMN IF NOT EXISTS query_prefix VARCHAR(500) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS document_prefix VARCHAR(500) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS build_total INTEGER NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS build_done INTEGER NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS build_error TEXT,
            ADD COLUMN IF NOT EXISTS build_heartbeat_at TIMESTAMPTZ;
        ALTER TABLE mcp_servers ADD COLUMN IF NOT EXISTS description VARCHAR(500) NOT NULL DEFAULT '';
        """
    )

    # Members work with the owner's packs, domains and prompts, so they may read them.
    for table, extra in (("job_packs", ""), ("domain_profiles", ""), ("prompt_templates", "workspace_id IS NULL AND")):
        op.execute(
            f"""
            DROP POLICY IF EXISTS {table}_member_read ON {table};
            CREATE POLICY {table}_member_read ON {table} FOR SELECT
                USING ({extra} {_collaborator_of(table)});
            """
        )

    # The settings tables stay private to their owner. Members get only what a model call needs.
    op.execute(
        f"""
        CREATE OR REPLACE FUNCTION model_settings_for(p_workspace_id text)
        RETURNS jsonb
        LANGUAGE plpgsql
        STABLE
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_caller text := {_CALLER};
            v_owner text := v_caller;
        BEGIN
            IF p_workspace_id IS NOT NULL THEN
                SELECT w.owner_id INTO v_owner FROM workspaces w
                WHERE w.id = p_workspace_id AND (
                    w.owner_id = v_caller
                    OR EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = w.id AND g.member_uid = v_caller
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                );
            END IF;
            IF COALESCE(v_owner, '') = '' THEN
                RETURN NULL;
            END IF;
            RETURN (
                SELECT jsonb_build_object(
                    'slots', COALESCE(s.selected_models_by_slot, '{{}}'::jsonb),
                    'endpoints', COALESCE(s.model_endpoints, '{{}}'::jsonb),
                    'ragConfig', COALESCE(s.preferences -> 'ragConfig', '{{}}'::jsonb),
                    'airGapped', s.preferences -> 'airGapped',
                    'egressRules', COALESCE((
                        SELECT jsonb_agg(jsonb_build_object('host', e.host, 'category', e.category, 'enabled', e.enabled))
                        FROM egress_host_rules e WHERE e.owner_id = v_owner
                    ), '[]'::jsonb),
                    'connections', COALESCE((
                        SELECT jsonb_agg(jsonb_build_object('id', c.id, 'kind', c.kind, 'baseUrl', c.base_url))
                        FROM user_connections c WHERE c.owner_id = v_owner AND c.enabled
                    ), '[]'::jsonb)
                )
                FROM (SELECT v_owner AS uid) o LEFT JOIN user_settings s ON s.owner_id = o.uid
            );
        END;
        $$;
        """
    )


def downgrade() -> None:
    op.execute("DROP FUNCTION IF EXISTS model_settings_for(text);")
    for table in ("job_packs", "domain_profiles", "prompt_templates"):
        op.execute(f"DROP POLICY IF EXISTS {table}_member_read ON {table};")
    op.execute(
        """
        ALTER TABLE embedding_indexes
            DROP COLUMN IF EXISTS label,
            DROP COLUMN IF EXISTS base_url,
            DROP COLUMN IF EXISTS send_dimensions_param,
            DROP COLUMN IF EXISTS query_prefix,
            DROP COLUMN IF EXISTS document_prefix,
            DROP COLUMN IF EXISTS build_total,
            DROP COLUMN IF EXISTS build_done,
            DROP COLUMN IF EXISTS build_error,
            DROP COLUMN IF EXISTS build_heartbeat_at;
        ALTER TABLE mcp_servers DROP COLUMN IF EXISTS description;
        """
    )
