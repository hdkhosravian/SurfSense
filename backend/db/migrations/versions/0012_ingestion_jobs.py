"""Search-index queue: retry with growing pauses, in order per document."""

from __future__ import annotations

from alembic import op

revision = "0012_ingestion_jobs"
down_revision = "0011_models_tools"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        ALTER TABLE vector_sync_outbox
            ADD COLUMN IF NOT EXISTS next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT now();
        DELETE FROM vector_sync_outbox WHERE status = 'done';
        -- Removals that ran out of attempts left purged documents in Qdrant. Queue them again,
        -- but only while the document is still gone: a later copy of it must not be wiped.
        UPDATE vector_sync_outbox o SET status = 'pending', attempts = 0
            WHERE o.status = 'failed' AND o.operation = 'delete_document'
              AND NOT EXISTS (SELECT 1 FROM documents d WHERE d.id = o.entity_id);
        UPDATE vector_sync_outbox SET status = 'pending' WHERE status = 'processing';
        DROP INDEX IF EXISTS idx_outbox_pending_poll;
        CREATE INDEX IF NOT EXISTS idx_outbox_due
            ON vector_sync_outbox (next_attempt_at, id) WHERE status = 'pending';
        CREATE INDEX IF NOT EXISTS idx_outbox_entity_order
            ON vector_sync_outbox (owner_id, entity_id, id);
        CREATE INDEX IF NOT EXISTS idx_outbox_container_purge
            ON vector_sync_outbox (owner_id, id) WHERE operation = 'purge_container';
        """
    )


def downgrade() -> None:
    op.execute(
        """
        DROP INDEX IF EXISTS idx_outbox_container_purge;
        DROP INDEX IF EXISTS idx_outbox_entity_order;
        DROP INDEX IF EXISTS idx_outbox_due;
        DELETE FROM vector_sync_outbox WHERE status = 'reserved';
        ALTER TABLE vector_sync_outbox DROP COLUMN IF EXISTS next_attempt_at;
        CREATE INDEX IF NOT EXISTS idx_outbox_pending_poll
            ON vector_sync_outbox (id ASC) WHERE status = 'pending' AND attempts < 5;
        """
    )
