"""Repairs to sharing, vault and session rules."""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0008_identity_access"
down_revision = "0007_domain_profiles"
branch_labels = None
depends_on = None

_PG_ROLE_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]{0,62}$")

_UID = "current_setting('app.current_uid', true)"
_ACTIVE_GATE = f"g.member_uid = {_UID} AND (g.expires_at IS NULL OR g.expires_at > now())"
_WHOLE_WORKSPACE = "cardinality(g.allowed_folder_ids) = 0 AND cardinality(g.allowed_document_ids) = 0"

_WORKSPACE_CONTENT_TABLES = ("research_threads", "studio_artifacts", "redline_clauses", "questionnaire_rows")


def _worker_role_name() -> str:
    raw = os.environ.get("POSTGRES_WORKER_USER", "lenz_worker").strip() or "lenz_worker"
    if not _PG_ROLE_RE.match(raw):
        raise ValueError(f"Invalid POSTGRES_WORKER_USER identifier: {raw!r}")
    return raw


def _member_document_rule(roles: str) -> str:
    """The same decision as assert_document_access: deny first, then scope, then the closest role."""
    return f"""
        documents.container_type = 'workspace'
        AND EXISTS (
            SELECT 1 FROM compiled_member_gates g
            WHERE g.workspace_id = documents.container_id
              AND g.owner_id = documents.owner_id
              AND {_ACTIVE_GATE}
              AND NOT (documents.id = ANY(g.denied_document_ids))
              AND (documents.folder_id IS NULL OR NOT (documents.folder_id = ANY(g.denied_folder_ids)))
              AND (
                  ({_WHOLE_WORKSPACE})
                  OR documents.folder_id = ANY(g.allowed_folder_ids)
                  OR documents.id = ANY(g.allowed_document_ids)
              )
              AND COALESCE(
                  g.document_roles ->> documents.id, g.folder_roles ->> documents.folder_id, g.base_role
              ) IN ({roles})
        )
    """


def _admin_rule(table: str, extra: str = "true") -> str:
    """An admin of the whole workspace, never one limited to some folders or documents."""
    return f"""
        EXISTS (
            SELECT 1 FROM compiled_member_gates g
            WHERE g.workspace_id = {table}.workspace_id
              AND g.owner_id = {table}.owner_id
              AND {_ACTIVE_GATE}
              AND g.base_role = 'admin'
              AND {_WHOLE_WORKSPACE}
              AND {extra}
        )
    """


def upgrade() -> None:
    worker_role = _worker_role_name()
    owner_or_worker = f"owner_id = {_UID} OR current_user = '{worker_role}'"

    # 1. A gate says which role holds where. One role for the whole row turned a folder editor into a
    #    workspace editor.
    op.execute(
        """
        ALTER TABLE compiled_member_gates
            ADD COLUMN IF NOT EXISTS base_role VARCHAR(32) NOT NULL DEFAULT 'viewer',
            ADD COLUMN IF NOT EXISTS folder_roles JSONB NOT NULL DEFAULT '{}'::jsonb,
            ADD COLUMN IF NOT EXISTS document_roles JSONB NOT NULL DEFAULT '{}'::jsonb;
        UPDATE compiled_member_gates SET base_role = role;

        -- Rows built from several grants may be wrong. Ending them makes the worker rebuild them.
        UPDATE compiled_member_gates g SET expires_at = now()
        WHERE (
            SELECT count(*) FROM access_grants a
            WHERE a.workspace_id = g.workspace_id AND a.member_uid = g.member_uid AND a.status = 'accepted'
        ) > 1;

        ALTER TABLE access_grants ALTER COLUMN status SET DEFAULT 'pending';
        ALTER TABLE share_links ADD COLUMN IF NOT EXISTS grant_expires_at TIMESTAMPTZ;
        """
    )

    # 2. Documents: members act through their gate, and nobody puts a document in another person's workspace.
    own_container = f"""
        owner_id = {_UID} AND (
            container_type <> 'workspace'
            OR EXISTS (SELECT 1 FROM workspaces w WHERE w.id = documents.container_id AND w.owner_id = {_UID})
        )
    """
    workspace_owner = f"""
        container_type = 'workspace' AND EXISTS (
            SELECT 1 FROM workspaces w WHERE w.id = documents.container_id AND w.owner_id = {_UID}
        )
    """
    may_edit = _member_document_rule("'editor', 'admin'")
    op.execute(
        f"""
        DROP POLICY IF EXISTS documents_insert_rls ON documents;
        CREATE POLICY documents_insert_rls ON documents FOR INSERT
            WITH CHECK (current_user = '{worker_role}' OR ({own_container}) OR ({may_edit}));

        DROP POLICY IF EXISTS documents_update_rls ON documents;
        CREATE POLICY documents_update_rls ON documents FOR UPDATE
            USING ({owner_or_worker} OR ({workspace_owner}) OR ({may_edit}))
            WITH CHECK (current_user = '{worker_role}' OR ({own_container}) OR ({workspace_owner}) OR ({may_edit}));

        DROP POLICY IF EXISTS documents_delete_rls ON documents;
        CREATE POLICY documents_delete_rls ON documents FOR DELETE
            USING ({owner_or_worker} OR ({workspace_owner}) OR ({_member_document_rule("'admin'")}));
        """
    )

    # 3. Grants and links: an admin of the whole workspace manages other people below admin, and gives
    #    nothing that lasts longer than their own access.
    manageable = f"""
        access_grants.member_uid IS DISTINCT FROM {_UID}
        AND access_grants.role <> 'admin'
        AND NOT (access_grants.target_type = 'folder' AND access_grants.target_id = ANY(g.denied_folder_ids))
        AND NOT (access_grants.target_type = 'document' AND access_grants.target_id = ANY(g.denied_document_ids))
    """
    grant_within_term = f"{manageable} AND (g.expires_at IS NULL OR access_grants.expires_at <= g.expires_at)"
    link_within_term = (
        "g.expires_at IS NULL OR (share_links.expires_at <= g.expires_at "
        "AND share_links.grant_expires_at <= g.expires_at)"
    )
    op.execute(
        f"""
        DROP POLICY IF EXISTS access_grants_select_rls ON access_grants;
        CREATE POLICY access_grants_select_rls ON access_grants FOR SELECT
            USING ({owner_or_worker} OR member_uid = {_UID} OR {_admin_rule("access_grants")});
        DROP POLICY IF EXISTS access_grants_insert_rls ON access_grants;
        CREATE POLICY access_grants_insert_rls ON access_grants FOR INSERT
            WITH CHECK ({owner_or_worker} OR {_admin_rule("access_grants", grant_within_term)});
        DROP POLICY IF EXISTS access_grants_update_rls ON access_grants;
        CREATE POLICY access_grants_update_rls ON access_grants FOR UPDATE
            USING ({owner_or_worker} OR {_admin_rule("access_grants", manageable)})
            WITH CHECK ({owner_or_worker} OR {_admin_rule("access_grants", grant_within_term)});
        DROP POLICY IF EXISTS access_grants_delete_rls ON access_grants;
        CREATE POLICY access_grants_delete_rls ON access_grants FOR DELETE
            USING ({owner_or_worker} OR {_admin_rule("access_grants", manageable)});

        DROP POLICY IF EXISTS share_links_owner_isolation ON share_links;
        DROP POLICY IF EXISTS share_links_rls ON share_links;
        CREATE POLICY share_links_rls ON share_links FOR ALL
            USING ({owner_or_worker} OR {_admin_rule("share_links")})
            WITH CHECK ({owner_or_worker} OR {_admin_rule("share_links", f"({link_within_term} OR share_links.revoked)")});
        """
    )

    # 4. RETURNING needs the row to be readable, so an editor could queue an index change but got an error.
    editor_of_owner = f"""
        EXISTS (
            SELECT 1 FROM compiled_member_gates g
            WHERE g.owner_id = vector_sync_outbox.owner_id AND {_ACTIVE_GATE} AND g.role IN ('editor', 'admin')
        )
    """
    op.execute(
        f"""
        DROP POLICY IF EXISTS vector_sync_outbox_rls ON vector_sync_outbox;
        CREATE POLICY vector_sync_outbox_rls ON vector_sync_outbox FOR ALL
            USING ({owner_or_worker} OR {editor_of_owner})
            WITH CHECK ({owner_or_worker} OR {editor_of_owner});
        """
    )

    # 5. Saved answers and outputs may quote documents that a limited member cannot open, so that member
    #    sees only their own.
    for table in _WORKSPACE_CONTENT_TABLES:
        op.execute(
            f"""
            ALTER TABLE {table} ADD COLUMN IF NOT EXISTS created_by VARCHAR(128);
            ALTER TABLE {table} ALTER COLUMN created_by SET DEFAULT NULLIF({_UID}, '');
            DROP POLICY IF EXISTS {table}_select_rls ON {table};
            CREATE POLICY {table}_select_rls ON {table} FOR SELECT
                USING (
                    {owner_or_worker}
                    OR EXISTS (
                        SELECT 1 FROM workspaces w WHERE w.id = {table}.workspace_id AND w.owner_id = {_UID}
                    )
                    OR EXISTS (
                        SELECT 1 FROM compiled_member_gates g
                        WHERE g.workspace_id = {table}.workspace_id
                          AND {_ACTIVE_GATE}
                          AND (
                              {table}.created_by = {_UID}
                              OR ({_WHOLE_WORKSPACE}
                                  AND cardinality(g.denied_folder_ids) = 0
                                  AND cardinality(g.denied_document_ids) = 0)
                          )
                    )
                );
            """
        )
    op.execute(
        f"""
        DROP POLICY IF EXISTS kg_entities_collab_rls ON kg_entities;
        CREATE POLICY kg_entities_collab_rls ON kg_entities
            USING (
                {owner_or_worker}
                -- The rules on documents decide which mentions the member can see.
                OR EXISTS (SELECT 1 FROM kg_entity_chunks c WHERE c.entity_id = kg_entities.id)
            )
            WITH CHECK ({owner_or_worker});
        """
    )

    # 6. Helpers that run above row-level security.
    op.execute(
        """
        CREATE OR REPLACE FUNCTION respond_to_access_grant(
            p_grant_id text, p_caller_uid text, p_caller_email text, p_decision text
        )
        RETURNS TABLE (grant_id text, owner_id text, workspace_id text, role text, status text)
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_grant access_grants%ROWTYPE;
        BEGIN
            IF p_decision NOT IN ('accepted', 'declined') THEN
                RAISE EXCEPTION 'Invalid grant decision: %', p_decision;
            END IF;

            SELECT * INTO v_grant FROM access_grants WHERE id = p_grant_id FOR UPDATE;
            -- A deny rule is not an invitation, and a declined invitation stays declined.
            IF NOT FOUND OR v_grant.effect <> 'allow' OR v_grant.status = 'declined' THEN
                RETURN;
            END IF;
            IF v_grant.member_uid IS NOT NULL THEN
                IF v_grant.member_uid <> p_caller_uid THEN
                    RETURN;
                END IF;
            ELSIF lower(COALESCE(v_grant.member_email, '')) <> lower(COALESCE(p_caller_email, ''))
                OR COALESCE(p_caller_email, '') = '' THEN
                RETURN;
            END IF;
            IF p_decision = 'accepted' AND v_grant.expires_at IS NOT NULL AND v_grant.expires_at <= now() THEN
                RAISE EXCEPTION 'GRANT_EXPIRED';
            END IF;

            UPDATE access_grants a
            SET status = p_decision, member_uid = COALESCE(a.member_uid, p_caller_uid)
            WHERE a.id = p_grant_id;

            grant_id := v_grant.id;
            owner_id := v_grant.owner_id;
            workspace_id := v_grant.workspace_id;
            role := v_grant.role;
            status := p_decision;
            RETURN NEXT;
        END;
        $$;

        -- An invited person cannot read the workspace yet, but must see who invites them and to what.
        CREATE OR REPLACE FUNCTION describe_access_grants(p_ids text[])
        RETURNS TABLE (
            grant_id text, owner_name text, owner_email text, member_name text, member_email text,
            workspace_name text, target_label text
        )
        LANGUAGE sql
        STABLE
        SECURITY DEFINER
        SET search_path = public
        AS $$
            SELECT a.id, o.display_name, o.email, m.display_name, m.email, w.name,
                CASE a.target_type
                    WHEN 'folder' THEN (
                        SELECT f ->> 'name' FROM jsonb_array_elements(w.folders) f WHERE f ->> 'id' = a.target_id LIMIT 1
                    )
                    WHEN 'document' THEN (SELECT d.title FROM documents d WHERE d.id = a.target_id)
                    ELSE w.name
                END
            FROM access_grants a
            JOIN users o ON o.uid = a.owner_id
            JOIN workspaces w ON w.id = a.workspace_id
            LEFT JOIN users m ON m.uid = a.member_uid
            WHERE a.id = ANY(p_ids)
              AND (
                  current_setting('app.current_uid', true) IN (a.owner_id, a.member_uid)
                  OR EXISTS (
                      SELECT 1 FROM compiled_member_gates g
                      WHERE g.workspace_id = a.workspace_id
                        AND g.member_uid = current_setting('app.current_uid', true)
                        AND g.base_role = 'admin'
                        AND (g.expires_at IS NULL OR g.expires_at > now())
                  )
              );
        $$;

        DROP FUNCTION IF EXISTS redeem_share_link_atomic(text, timestamptz, text, text);
        CREATE FUNCTION redeem_share_link_atomic(
            p_token_hash text, p_now timestamptz, p_caller_uid text, p_password_hash text DEFAULT NULL
        )
        RETURNS TABLE (
            owner_id text, workspace_id text, target_type text, target_id text, role text,
            already_member boolean, grant_expires_at timestamptz
        )
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_link share_links%ROWTYPE;
            v_role text;
        BEGIN
            SELECT * INTO v_link FROM share_links s WHERE s.token_hash = p_token_hash FOR UPDATE;
            IF NOT FOUND OR v_link.revoked OR v_link.expires_at <= p_now THEN
                RETURN;
            END IF;
            IF v_link.password_hash IS NOT NULL AND v_link.password_hash <> COALESCE(p_password_hash, '') THEN
                RAISE EXCEPTION 'INVALID_SHARE_PASSWORD';
            END IF;

            owner_id := v_link.owner_id;
            workspace_id := v_link.workspace_id;
            target_type := COALESCE(NULLIF(v_link.target_type, ''), 'workspace');
            target_id := COALESCE(NULLIF(v_link.target_id, ''), v_link.workspace_id);
            grant_expires_at := v_link.grant_expires_at;

            IF v_link.owner_id = p_caller_uid THEN
                role := 'owner';
                already_member := true;
                RETURN NEXT;
                RETURN;
            END IF;

            -- Someone who already has this much access, here or on the whole workspace, uses up nothing.
            SELECT a.role INTO v_role
            FROM access_grants a
            WHERE a.workspace_id = v_link.workspace_id
              AND a.member_uid = p_caller_uid
              AND a.effect = 'allow'
              AND a.status = 'accepted'
              AND (a.expires_at IS NULL OR a.expires_at > p_now)
              AND (a.target_type = 'workspace'
                   OR (a.target_type = redeem_share_link_atomic.target_type
                       AND a.target_id = redeem_share_link_atomic.target_id))
              AND array_position(ARRAY['viewer', 'editor', 'admin'], a.role::text)
                  >= array_position(ARRAY['viewer', 'editor', 'admin'], v_link.role::text)
            ORDER BY array_position(ARRAY['viewer', 'editor', 'admin'], a.role::text) DESC
            LIMIT 1;

            already_member := v_role IS NOT NULL;
            role := COALESCE(v_role, v_link.role);
            IF NOT already_member THEN
                IF v_link.used_count >= v_link.max_uses THEN
                    RETURN;
                END IF;
                UPDATE share_links s SET used_count = s.used_count + 1 WHERE s.token_hash = p_token_hash;
            END IF;
            RETURN NEXT;
        END;
        $$;

        CREATE OR REPLACE FUNCTION rotate_auth_session(
            p_old_hash text, p_new_sid text, p_new_hash text, p_user_agent text, p_ip text,
            p_new_expires_at timestamptz
        )
        RETURNS TABLE (uid text, email text, display_name text, system_role text, auth_time timestamptz)
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_sess auth_sessions%ROWTYPE;
            v_user users%ROWTYPE;
        BEGIN
            SELECT * INTO v_sess FROM auth_sessions WHERE refresh_token_hash = p_old_hash FOR UPDATE;
            IF NOT FOUND THEN
                RETURN;
            END IF;

            -- A used token means theft and ends the whole family. The exception is two tabs that send the
            -- same cookie at the same moment: the token was replaced seconds ago and its successor is live.
            IF v_sess.revoked_at IS NOT NULL AND NOT (
                v_sess.revoked_at > now() - interval '10 seconds'
                AND EXISTS (
                    SELECT 1 FROM auth_sessions s WHERE s.rotated_from_id = v_sess.id AND s.revoked_at IS NULL
                )
            ) THEN
                UPDATE auth_sessions s SET revoked_at = COALESCE(s.revoked_at, now())
                WHERE s.token_family_id = v_sess.token_family_id;
                RETURN;
            END IF;

            SELECT * INTO v_user FROM users u WHERE u.uid = v_sess.user_id;
            IF v_sess.expires_at <= now() OR NOT COALESCE(v_user.is_active, false)
               OR v_sess.auth_time < v_user.tokens_valid_after THEN
                UPDATE auth_sessions s SET revoked_at = COALESCE(s.revoked_at, now()) WHERE s.id = v_sess.id;
                RETURN;
            END IF;

            UPDATE auth_sessions s SET revoked_at = COALESCE(s.revoked_at, now()) WHERE s.id = v_sess.id;
            INSERT INTO auth_sessions (
                id, user_id, token_family_id, refresh_token_hash, rotated_from_id,
                user_agent, ip_address, auth_time, expires_at
            )
            VALUES (
                p_new_sid, v_sess.user_id, v_sess.token_family_id, p_new_hash, v_sess.id,
                p_user_agent, p_ip, v_sess.auth_time, p_new_expires_at
            );

            uid := v_user.uid;
            email := v_user.email;
            display_name := v_user.display_name;
            system_role := v_user.system_role;
            auth_time := v_sess.auth_time;
            RETURN NEXT;
        END;
        $$;

        -- Two tabs can hold two live tokens of one sign-in. Signing out ends both.
        CREATE OR REPLACE FUNCTION revoke_refresh_session(p_refresh_hash text)
        RETURNS void
        LANGUAGE sql
        SECURITY DEFINER
        SET search_path = public
        AS $$
            UPDATE auth_sessions SET revoked_at = now()
            WHERE revoked_at IS NULL AND token_family_id = (
                SELECT s.token_family_id FROM auth_sessions s WHERE s.refresh_token_hash = p_refresh_hash
            );
        $$;
        """
    )
    op.execute(
        f"""
        CREATE OR REPLACE FUNCTION mark_blob_orphan_if_unreferenced(p_storage_key text, p_owner_id text)
        RETURNS boolean
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        BEGIN
            -- current_user is the owner of this function here, so the worker is known by session_user.
            IF session_user <> '{worker_role}'
               AND p_owner_id IS DISTINCT FROM {_UID}
               AND NOT EXISTS (
                   SELECT 1 FROM compiled_member_gates g
                   WHERE g.owner_id = p_owner_id AND {_ACTIVE_GATE} AND g.role = 'admin'
               ) THEN
                RAISE EXCEPTION 'forbidden: caller does not match blob owner';
            END IF;

            IF EXISTS (SELECT 1 FROM documents d WHERE d.storage_key = p_storage_key AND d.owner_id = p_owner_id) THEN
                RETURN false;
            END IF;
            UPDATE storage_blobs sb
            SET status = 'orphan_pending', orphaned_at = now()
            WHERE sb.storage_key = p_storage_key AND sb.owner_id = p_owner_id AND sb.status <> 'orphan_pending';
            RETURN true;
        END;
        $$;
        """
    )

    # 7. The vault keeps the browser's record as one object. The old columns stay, because a lost wrapped key
    #    cannot be made again, but new rows no longer fill them.
    op.execute(
        """
        ALTER TABLE vault_keyrings ADD COLUMN IF NOT EXISTS record JSONB;
        DO $$
        DECLARE
            v_column text;
        BEGIN
            FOR v_column IN
                SELECT column_name FROM information_schema.columns
                WHERE table_schema = current_schema() AND table_name = 'vault_keyrings' AND is_nullable = 'NO'
                  AND column_name IN ('kdf_algorithm', 'kdf_iterations', 'kdf_salt_b64', 'verification_token',
                                      'wrapped_workspace_deks')
            LOOP
                EXECUTE format('ALTER TABLE vault_keyrings ALTER COLUMN %I DROP NOT NULL', v_column);
            END LOOP;
        END $$;
        ALTER TABLE users DROP COLUMN IF EXISTS photo_url;
        """
    )


def downgrade() -> None:
    raise NotImplementedError("The older rules let a limited admin take over a workspace. Restore a backup instead.")
