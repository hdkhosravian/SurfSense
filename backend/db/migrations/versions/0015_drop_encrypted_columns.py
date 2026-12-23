"""Drop the columns that were meant to hold browser-encrypted content.

Nothing ever wrote them: the vault keeps keys, and documents stay readable on the server, because search,
calculations and quotations need the text. An empty column that is named "encrypted" promised otherwise.
"""

from __future__ import annotations

from alembic import op

revision = "0015_drop_encrypted_columns"
down_revision = "0014_review_clause_index"
branch_labels = None
depends_on = None

_TABLES = (
    "workspaces",
    "global_libraries",
    "documents",
    "document_sections",
    "document_chunks",
    "extracted_tables",
    "research_threads",
    "studio_artifacts",
)


def upgrade() -> None:
    for table in _TABLES:
        op.execute(f"ALTER TABLE {table} DROP COLUMN IF EXISTS encrypted_payload;")
    op.execute("ALTER TABLE access_grants DROP COLUMN IF EXISTS wrapped_shared_dek;")


def downgrade() -> None:
    for table in _TABLES:
        op.execute(f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS encrypted_payload JSONB;")
    op.execute("ALTER TABLE access_grants ADD COLUMN IF NOT EXISTS wrapped_shared_dek JSONB;")
