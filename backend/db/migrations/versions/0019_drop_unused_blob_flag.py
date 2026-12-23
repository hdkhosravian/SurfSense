"""Drop `storage_blobs.is_encrypted_blob`, which nothing reads or writes."""

from __future__ import annotations

from alembic import op

revision = "0019_drop_unused_blob_flag"
down_revision = "0018_saved_content_sources"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TABLE storage_blobs DROP COLUMN IF EXISTS is_encrypted_blob")


def downgrade() -> None:
    op.execute("ALTER TABLE storage_blobs ADD COLUMN IF NOT EXISTS is_encrypted_blob BOOLEAN NOT NULL DEFAULT false")
