"""Repairs to documents and the global library."""

from __future__ import annotations

from alembic import op

revision = "0010_documents"
down_revision = "0009_answers"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        ALTER TABLE documents
            ADD COLUMN IF NOT EXISTS original_folder_id VARCHAR(128),
            ADD COLUMN IF NOT EXISTS original_folder_path TEXT,
            ADD COLUMN IF NOT EXISTS prevent_delete BOOLEAN NOT NULL DEFAULT false,
            ADD COLUMN IF NOT EXISTS source_url VARCHAR(2048);
        ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS folders_version INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE global_libraries ADD COLUMN IF NOT EXISTS folders_version INTEGER NOT NULL DEFAULT 0;

        -- Entities left behind by workspaces deleted before now. A role that row security filters
        -- sees no workspaces at all, so every entity would look orphaned: only a bypassing role cleans up.
        DO $$
        BEGIN
            IF (SELECT rolsuper OR rolbypassrls FROM pg_roles WHERE rolname = current_user) THEN
                DELETE FROM kg_entities e
                WHERE e.container_type = 'workspace'
                  AND NOT EXISTS (SELECT 1 FROM workspaces w WHERE w.id = e.container_id);
            END IF;
        END $$;
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TABLE documents
            DROP COLUMN IF EXISTS original_folder_id,
            DROP COLUMN IF EXISTS original_folder_path,
            DROP COLUMN IF EXISTS prevent_delete,
            DROP COLUMN IF EXISTS source_url;
        ALTER TABLE workspaces DROP COLUMN IF EXISTS folders_version;
        ALTER TABLE global_libraries DROP COLUMN IF EXISTS folders_version;
        """
    )
