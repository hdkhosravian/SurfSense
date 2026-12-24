"""Say which run owns a full review, and keep the words around a table that decide how its figures are read."""

from __future__ import annotations

from alembic import op

revision = "0025_review_run_and_table_place"
down_revision = "0024_full_reviews"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        ALTER TABLE full_reviews ADD COLUMN IF NOT EXISTS run_token VARCHAR(32) NOT NULL DEFAULT '';
        ALTER TABLE extracted_tables ADD COLUMN IF NOT EXISTS place TEXT NOT NULL DEFAULT '';
        -- A table from before this column keeps the name that decided until now.
        UPDATE extracted_tables SET place = sheet_name WHERE place = '';
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TABLE extracted_tables DROP COLUMN IF EXISTS place;
        ALTER TABLE full_reviews DROP COLUMN IF EXISTS run_token;
        """
    )
