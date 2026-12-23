"""Index review clauses by document, and drop the second copy of that foreign key.

Deleting a document and opening a review both look clauses up by document; without the index each one read the
whole table. Migration 0004 added a foreign key that the table already had.
"""

from __future__ import annotations

from alembic import op

revision = "0014_review_clause_index"
down_revision = "0013_drop_redaction_mode"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        CREATE INDEX IF NOT EXISTS ix_redline_clauses_document_id ON redline_clauses (document_id);
        ALTER TABLE redline_clauses DROP CONSTRAINT IF EXISTS fk_redline_clauses_document;
        """
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_redline_clauses_document_id;")
