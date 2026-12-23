"""Drop the redaction setting of a workspace. Nothing ever read it, so it promised a protection that did not exist."""

from __future__ import annotations

from alembic import op

revision = "0013_drop_redaction_mode"
down_revision = "0012_ingestion_jobs"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TABLE workspaces DROP COLUMN IF EXISTS pii_redaction_mode;")


def downgrade() -> None:
    op.execute(
        "ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS pii_redaction_mode VARCHAR(32) NOT NULL DEFAULT 'none';"
    )
