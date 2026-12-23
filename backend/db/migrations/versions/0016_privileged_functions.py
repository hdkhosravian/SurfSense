"""Remove the share-link function that asks for no password, and take function rights away from PUBLIC.

Migration 0008 added a version of `redeem_share_link_atomic` that checks the link's password and left the older
one in place. No code calls the older one, but it could still redeem a protected link. The functions that run
with their owner's rights are the only way around row-level security, so only the application roles, which
already hold their own grant, may call them.

The default for later functions is changed without `IN SCHEMA`: a default for one schema can only add to the
global one, so it could not take the right from PUBLIC.
"""

from __future__ import annotations

from alembic import op

revision = "0016_privileged_functions"
down_revision = "0015_drop_encrypted_columns"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute(
        """
        DROP FUNCTION IF EXISTS redeem_share_link_atomic(text, timestamptz, text);
        REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC;
        ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER DEFAULT PRIVILEGES GRANT EXECUTE ON FUNCTIONS TO PUBLIC;
        GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO PUBLIC;
        """
    )
