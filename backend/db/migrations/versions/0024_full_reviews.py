"""Keep reviews that read every document of a scope, with one row for each document."""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0024_full_reviews"
down_revision = "0023_contract_register"
branch_labels = None
depends_on = None

_GATE = """
    SELECT 1 FROM compiled_member_gates g
    WHERE g.workspace_id = {review}.workspace_id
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
    uid = "current_setting('app.current_uid', true)"
    gate = _GATE.format(review="full_reviews")
    may_write = f"""
        EXISTS (
            SELECT 1 FROM full_reviews r
            WHERE r.id = full_review_items.review_id
              AND (r.owner_id = {uid} OR EXISTS ({_GATE.format(review="r")} AND g.role IN ('editor', 'admin')))
        )
        AND EXISTS (SELECT 1 FROM documents d WHERE d.id = full_review_items.document_id)
    """
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS full_reviews (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            workspace_id VARCHAR(128) NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
            asked_by VARCHAR(128) NOT NULL,
            criterion TEXT NOT NULL,
            threshold JSONB,
            status VARCHAR(12) NOT NULL DEFAULT 'running',
            error TEXT,
            heartbeat_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_full_reviews_owner_id ON full_reviews (owner_id);
        CREATE INDEX IF NOT EXISTS ix_full_reviews_workspace_id ON full_reviews (workspace_id);
        ALTER TABLE full_reviews DROP CONSTRAINT IF EXISTS ck_full_reviews_status;
        ALTER TABLE full_reviews ADD CONSTRAINT ck_full_reviews_status
            CHECK (status IN ('running', 'finished', 'stopped', 'failed'));

        CREATE TABLE IF NOT EXISTS full_review_items (
            id VARCHAR(256) PRIMARY KEY,
            review_id VARCHAR(128) NOT NULL REFERENCES full_reviews(id) ON DELETE CASCADE,
            owner_id VARCHAR(128) NOT NULL,
            document_id VARCHAR(128) NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
            state VARCHAR(12) NOT NULL DEFAULT 'pending',
            quotes JSONB NOT NULL DEFAULT '[]',
            note TEXT NOT NULL DEFAULT '',
            decision VARCHAR(16) NOT NULL DEFAULT '',
            decided_by VARCHAR(128) NOT NULL DEFAULT '',
            sampled BOOLEAN NOT NULL DEFAULT false,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            UNIQUE (review_id, document_id)
        );
        CREATE INDEX IF NOT EXISTS ix_full_review_items_state ON full_review_items (review_id, state);
        CREATE INDEX IF NOT EXISTS ix_full_review_items_document_id ON full_review_items (document_id);
        ALTER TABLE full_review_items DROP CONSTRAINT IF EXISTS ck_full_review_items_values;
        ALTER TABLE full_review_items ADD CONSTRAINT ck_full_review_items_values CHECK (
            state IN ('pending', 'found', 'uncertain', 'not_found', 'failed', 'unreadable')
            AND decision IN ('', 'relevant', 'not_relevant')
        );

        ALTER TABLE full_reviews ENABLE ROW LEVEL SECURITY;
        ALTER TABLE full_reviews FORCE ROW LEVEL SECURITY;
        ALTER TABLE full_review_items ENABLE ROW LEVEL SECURITY;
        ALTER TABLE full_review_items FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS full_reviews_select_rls ON full_reviews;
        DROP POLICY IF EXISTS full_reviews_insert_rls ON full_reviews;
        DROP POLICY IF EXISTS full_reviews_update_rls ON full_reviews;
        DROP POLICY IF EXISTS full_reviews_delete_rls ON full_reviews;
        DROP POLICY IF EXISTS full_review_items_select_rls ON full_review_items;
        DROP POLICY IF EXISTS full_review_items_insert_rls ON full_review_items;
        DROP POLICY IF EXISTS full_review_items_update_rls ON full_review_items;
        CREATE POLICY full_reviews_select_rls ON full_reviews FOR SELECT
            USING (owner_id = {uid} OR current_user = '{worker}' OR EXISTS ({gate}));
        CREATE POLICY full_reviews_insert_rls ON full_reviews FOR INSERT
            WITH CHECK (
                asked_by = {uid}
                AND EXISTS (SELECT 1 FROM workspaces w WHERE w.id = full_reviews.workspace_id AND w.owner_id = full_reviews.owner_id)
                AND (owner_id = {uid} OR EXISTS ({gate} AND g.role IN ('editor', 'admin')))
            );
        CREATE POLICY full_reviews_update_rls ON full_reviews FOR UPDATE
            USING (owner_id = {uid} OR current_user = '{worker}' OR EXISTS ({gate} AND g.role IN ('editor', 'admin')))
            WITH CHECK (owner_id = {uid} OR current_user = '{worker}' OR EXISTS ({gate} AND g.role IN ('editor', 'admin')));
        CREATE POLICY full_reviews_delete_rls ON full_reviews FOR DELETE USING (owner_id = {uid} OR asked_by = {uid});

        -- The rules on documents apply inside the subquery, so a member never sees a row about a closed document.
        CREATE POLICY full_review_items_select_rls ON full_review_items FOR SELECT
            USING (
                current_user = '{worker}'
                OR (
                    EXISTS (SELECT 1 FROM full_reviews r WHERE r.id = full_review_items.review_id)
                    AND EXISTS (SELECT 1 FROM documents d WHERE d.id = full_review_items.document_id)
                )
            );
        CREATE POLICY full_review_items_insert_rls ON full_review_items FOR INSERT WITH CHECK ({may_write});
        CREATE POLICY full_review_items_update_rls ON full_review_items FOR UPDATE
            USING (current_user = '{worker}' OR ({may_write})) WITH CHECK (current_user = '{worker}' OR ({may_write}));
        """
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS full_review_items; DROP TABLE IF EXISTS full_reviews;")
