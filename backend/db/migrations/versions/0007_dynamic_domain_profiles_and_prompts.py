"""Add dynamic domain profiles, layered prompt templates, and document domain metadata with strict RLS.

Revision ID: 0007_dynamic_domain_profiles_and_prompts
Revises: 0006_rag_v2_kg_and_tabular_analytics
Create Date: 2026-12-19
"""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0007_dynamic_domain_profiles_and_prompts"
down_revision = "0006_rag_v2_kg_and_tabular_analytics"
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

    # 1. Extend workspaces and documents with dynamic domain & prompt configuration.
    op.execute(
        """
        ALTER TABLE workspaces
            ADD COLUMN IF NOT EXISTS domain_key VARCHAR(64) NOT NULL DEFAULT 'general',
            ADD COLUMN IF NOT EXISTS domain_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
            ADD COLUMN IF NOT EXISTS prompt_config JSONB NOT NULL DEFAULT '{}'::jsonb;

        CREATE INDEX IF NOT EXISTS idx_workspaces_domain_key
            ON workspaces (owner_id, domain_key);

        ALTER TABLE documents
            ADD COLUMN IF NOT EXISTS domain_key VARCHAR(64) NOT NULL DEFAULT 'general',
            ADD COLUMN IF NOT EXISTS subject_ref VARCHAR(160) NOT NULL DEFAULT '',
            ADD COLUMN IF NOT EXISTS custom_tags JSONB NOT NULL DEFAULT '[]'::jsonb;

        CREATE INDEX IF NOT EXISTS idx_documents_domain_subject
            ON documents (container_id, domain_key, subject_ref);
        """
    )

    # 2. Tenant-owned custom domain profiles and versioned prompt templates with FORCE RLS.
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS domain_profiles (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
            domain_key VARCHAR(64) NOT NULL,
            name VARCHAR(160) NOT NULL,
            english_name VARCHAR(160) NOT NULL DEFAULT '',
            description TEXT NOT NULL DEFAULT '',
            config_json JSONB NOT NULL DEFAULT '{{}}'::jsonb,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );

        CREATE INDEX IF NOT EXISTS idx_domain_profiles_owner_key
            ON domain_profiles (owner_id, domain_key);

        ALTER TABLE domain_profiles ENABLE ROW LEVEL SECURITY;
        ALTER TABLE domain_profiles FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS domain_profiles_owner_rls ON domain_profiles;
        CREATE POLICY domain_profiles_owner_rls ON domain_profiles
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
            );

        CREATE TABLE IF NOT EXISTS prompt_templates (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
            workspace_id VARCHAR(128) REFERENCES workspaces(id) ON DELETE CASCADE,
            domain_key VARCHAR(64) NOT NULL DEFAULT 'general',
            stage VARCHAR(64) NOT NULL,
            system_prompt TEXT NOT NULL DEFAULT '',
            user_template TEXT NOT NULL DEFAULT '',
            is_active BOOLEAN NOT NULL DEFAULT TRUE,
            version INTEGER NOT NULL DEFAULT 1,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );

        CREATE INDEX IF NOT EXISTS idx_prompt_templates_lookup
            ON prompt_templates (owner_id, workspace_id, domain_key, stage);

        ALTER TABLE prompt_templates ENABLE ROW LEVEL SECURITY;
        ALTER TABLE prompt_templates FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS prompt_templates_collab_rls ON prompt_templates;
        CREATE POLICY prompt_templates_collab_rls ON prompt_templates
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    workspace_id IS NOT NULL
                    AND EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = prompt_templates.workspace_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR (
                    workspace_id IS NOT NULL
                    AND EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = prompt_templates.workspace_id
                          AND g.member_uid = current_setting('app.current_uid', true)
                          AND g.role IN ('owner', 'admin', 'editor')
                          AND (g.expires_at IS NULL OR g.expires_at > now())
                    )
                )
            );
        """
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS prompt_templates CASCADE;")
    op.execute("DROP TABLE IF EXISTS domain_profiles CASCADE;")
    op.execute("DROP INDEX IF EXISTS idx_documents_domain_subject;")
    op.execute("DROP INDEX IF EXISTS idx_workspaces_domain_key;")
    op.execute(
        """
        ALTER TABLE documents
            DROP COLUMN IF EXISTS domain_key,
            DROP COLUMN IF EXISTS subject_ref,
            DROP COLUMN IF EXISTS custom_tags;

        ALTER TABLE workspaces
            DROP COLUMN IF EXISTS domain_key,
            DROP COLUMN IF EXISTS domain_profile,
            DROP COLUMN IF EXISTS prompt_config;
        """
    )
