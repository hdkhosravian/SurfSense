"""Native PostgreSQL offline auth, auth_sessions, collaborator RBAC extensions, user_settings, egress_host_rules, job_packs, and mcp_servers.

Revision ID: 0003_native_auth_rbac_settings_mcp
Revises: 0002_fix_rls_and_indexes
Create Date: 2026-12-18
"""

from __future__ import annotations

import os
import re

from alembic import op

revision = "0003_native_auth_rbac_settings_mcp"
down_revision = "0002_fix_rls_and_indexes"
branch_labels = None
depends_on = None

_PG_ROLE_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]{0,62}$")


def _worker_role_name() -> str:
    raw = os.environ.get("POSTGRES_WORKER_USER", "lenz_worker").strip() or "lenz_worker"
    if not _PG_ROLE_RE.match(raw):
        raise ValueError(f"Invalid POSTGRES_WORKER_USER identifier: {raw!r}")
    return raw


def upgrade() -> None:
    worker_role = _worker_role_name()

    # 1. Extend users table for native offline auth.
    op.execute(
        """
        ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS system_role VARCHAR(24) NOT NULL DEFAULT 'member';
        ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS last_auth_at TIMESTAMPTZ;
        CREATE UNIQUE INDEX IF NOT EXISTS uq_users_lower_email ON users (lower(email)) WHERE email IS NOT NULL;
        """
    )

    # 2. Create auth_sessions table with FORCE RLS.
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS auth_sessions (
            id VARCHAR(128) PRIMARY KEY,
            user_id VARCHAR(128) NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
            token_family_id VARCHAR(128) NOT NULL,
            refresh_token_hash VARCHAR(64) NOT NULL UNIQUE,
            rotated_from_id VARCHAR(128),
            user_agent VARCHAR(512),
            ip_address VARCHAR(64),
            auth_time TIMESTAMPTZ NOT NULL DEFAULT now(),
            expires_at TIMESTAMPTZ NOT NULL,
            revoked_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_auth_sessions_user ON auth_sessions (user_id);
        CREATE INDEX IF NOT EXISTS ix_auth_sessions_family ON auth_sessions (token_family_id);
        CREATE INDEX IF NOT EXISTS ix_auth_sessions_expires ON auth_sessions (expires_at);

        ALTER TABLE auth_sessions ENABLE ROW LEVEL SECURITY;
        ALTER TABLE auth_sessions FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS auth_sessions_rls ON auth_sessions;
        CREATE POLICY auth_sessions_rls ON auth_sessions FOR ALL
            USING (user_id = current_setting('app.current_uid', true) OR current_user = '{worker_role}')
            WITH CHECK (user_id = current_setting('app.current_uid', true) OR current_user = '{worker_role}');
        """
    )

    # 3. SECURITY DEFINER auth helpers safe under FORCE RLS (no public table exposure).
    op.execute(
        """
        CREATE OR REPLACE FUNCTION count_registered_users()
        RETURNS bigint
        LANGUAGE sql
        SECURITY DEFINER
        SET search_path = public
        AS $$
            SELECT count(*)::bigint FROM users WHERE password_hash IS NOT NULL;
        $$;

        CREATE OR REPLACE FUNCTION bootstrap_initial_admin(
            p_uid text,
            p_email text,
            p_display_name text,
            p_password_hash text,
            p_session_id text,
            p_family_id text,
            p_refresh_hash text,
            p_user_agent text,
            p_ip text,
            p_expires_at timestamptz
        )
        RETURNS boolean
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_count bigint;
        BEGIN
            LOCK TABLE users IN EXCLUSIVE MODE;
            SELECT count(*) INTO v_count FROM users WHERE password_hash IS NOT NULL;
            IF v_count > 0 THEN
                RETURN false;
            END IF;

            INSERT INTO users (uid, email, email_verified, display_name, password_hash, system_role, is_active, last_auth_at)
            VALUES (p_uid, lower(p_email), true, p_display_name, p_password_hash, 'admin', true, now());

            INSERT INTO auth_sessions (id, user_id, token_family_id, refresh_token_hash, user_agent, ip_address, auth_time, expires_at)
            VALUES (p_session_id, p_uid, p_family_id, p_refresh_hash, p_user_agent, p_ip, now(), p_expires_at);

            RETURN true;
        END;
        $$;

        CREATE OR REPLACE FUNCTION register_native_user(
            p_uid text,
            p_email text,
            p_display_name text,
            p_password_hash text,
            p_session_id text,
            p_family_id text,
            p_refresh_hash text,
            p_user_agent text,
            p_ip text,
            p_expires_at timestamptz
        )
        RETURNS text
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_existing bigint;
            v_total bigint;
            v_role text;
        BEGIN
            LOCK TABLE users IN EXCLUSIVE MODE;
            SELECT count(*) INTO v_existing FROM users WHERE lower(email) = lower(p_email);
            IF v_existing > 0 THEN
                RETURN 'email_taken';
            END IF;

            SELECT count(*) INTO v_total FROM users WHERE password_hash IS NOT NULL;
            v_role := CASE WHEN v_total = 0 THEN 'admin' ELSE 'member' END;

            INSERT INTO users (uid, email, email_verified, display_name, password_hash, system_role, is_active, last_auth_at)
            VALUES (p_uid, lower(p_email), true, p_display_name, p_password_hash, v_role, true, now());

            INSERT INTO auth_sessions (id, user_id, token_family_id, refresh_token_hash, user_agent, ip_address, auth_time, expires_at)
            VALUES (p_session_id, p_uid, p_family_id, p_refresh_hash, p_user_agent, p_ip, now(), p_expires_at);

            RETURN v_role;
        END;
        $$;

        CREATE OR REPLACE FUNCTION lookup_user_for_login(p_email text)
        RETURNS TABLE (
            uid text,
            email text,
            display_name text,
            password_hash text,
            system_role text,
            is_active boolean
        )
        LANGUAGE sql
        SECURITY DEFINER
        SET search_path = public
        AS $$
            SELECT u.uid, u.email, u.display_name, u.password_hash, u.system_role, u.is_active
            FROM users u
            WHERE lower(u.email) = lower(p_email)
            LIMIT 1;
        $$;

        CREATE OR REPLACE FUNCTION lookup_user_by_email(p_email text)
        RETURNS TABLE (uid text, email text, display_name text)
        LANGUAGE sql
        SECURITY DEFINER
        SET search_path = public
        AS $$
            SELECT u.uid, u.email, u.display_name
            FROM users u
            WHERE lower(u.email) = lower(p_email) AND u.is_active = true
            LIMIT 1;
        $$;

        CREATE OR REPLACE FUNCTION create_auth_session(
            p_session_id text,
            p_uid text,
            p_family_id text,
            p_refresh_hash text,
            p_user_agent text,
            p_ip text,
            p_expires_at timestamptz
        )
        RETURNS void
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        BEGIN
            UPDATE users SET last_auth_at = now(), updated_at = now() WHERE uid = p_uid;
            INSERT INTO auth_sessions (id, user_id, token_family_id, refresh_token_hash, user_agent, ip_address, auth_time, expires_at)
            VALUES (p_session_id, p_uid, p_family_id, p_refresh_hash, p_user_agent, p_ip, now(), p_expires_at);
        END;
        $$;

        CREATE OR REPLACE FUNCTION rotate_auth_session(
            p_old_hash text,
            p_new_sid text,
            p_new_hash text,
            p_user_agent text,
            p_ip text,
            p_new_expires_at timestamptz
        )
        RETURNS TABLE (
            uid text,
            email text,
            display_name text,
            system_role text,
            auth_time timestamptz
        )
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
            v_sess auth_sessions%ROWTYPE;
            v_user users%ROWTYPE;
        BEGIN
            SELECT * INTO v_sess
            FROM auth_sessions
            WHERE refresh_token_hash = p_old_hash
            FOR UPDATE;

            IF NOT FOUND THEN
                RETURN;
            END IF;

            -- Replay detection: if a rotated/revoked token is reused, revoke the entire family.
            IF v_sess.revoked_at IS NOT NULL THEN
                UPDATE auth_sessions
                SET revoked_at = COALESCE(revoked_at, now())
                WHERE token_family_id = v_sess.token_family_id;
                RETURN;
            END IF;

            IF v_sess.expires_at <= now() THEN
                UPDATE auth_sessions SET revoked_at = now() WHERE id = v_sess.id;
                RETURN;
            END IF;

            SELECT * INTO v_user FROM users WHERE users.uid = v_sess.user_id;
            IF NOT FOUND OR NOT v_user.is_active THEN
                UPDATE auth_sessions SET revoked_at = now() WHERE id = v_sess.id;
                RETURN;
            END IF;

            IF v_user.tokens_valid_after IS NOT NULL AND v_sess.auth_time < v_user.tokens_valid_after THEN
                UPDATE auth_sessions SET revoked_at = now() WHERE id = v_sess.id;
                RETURN;
            END IF;

            UPDATE auth_sessions SET revoked_at = now() WHERE id = v_sess.id;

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

        CREATE OR REPLACE FUNCTION revoke_refresh_session(p_refresh_hash text)
        RETURNS void
        LANGUAGE sql
        SECURITY DEFINER
        SET search_path = public
        AS $$
            UPDATE auth_sessions SET revoked_at = now()
            WHERE refresh_token_hash = p_refresh_hash AND revoked_at IS NULL;
        $$;
        """
    )

    # 4. Extend access_grants for invite status, delegated admin, and shared vault DEK + RLS.
    op.execute(
        f"""
        ALTER TABLE access_grants ADD COLUMN IF NOT EXISTS invited_by_uid VARCHAR(128);
        ALTER TABLE access_grants ADD COLUMN IF NOT EXISTS status VARCHAR(24) NOT NULL DEFAULT 'accepted';
        ALTER TABLE access_grants ADD COLUMN IF NOT EXISTS wrapped_shared_dek JSONB;
        CREATE INDEX IF NOT EXISTS ix_access_grants_member_email ON access_grants (lower(member_email));
        CREATE INDEX IF NOT EXISTS ix_access_grants_status ON access_grants (status);

        DROP POLICY IF EXISTS access_grants_rls ON access_grants;
        CREATE POLICY access_grants_rls ON access_grants FOR ALL
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR member_uid = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = access_grants.workspace_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role = 'admin'
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR member_uid = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = access_grants.workspace_id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role = 'admin'
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );

        DROP POLICY IF EXISTS workspaces_update_rls ON workspaces;
        CREATE POLICY workspaces_update_rls ON workspaces FOR UPDATE
            USING (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = workspaces.id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role IN ('editor', 'admin')
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            )
            WITH CHECK (
                owner_id = current_setting('app.current_uid', true)
                OR current_user = '{worker_role}'
                OR EXISTS (
                    SELECT 1 FROM compiled_member_gates g
                    WHERE g.workspace_id = workspaces.id
                      AND g.member_uid = current_setting('app.current_uid', true)
                      AND g.role IN ('editor', 'admin')
                      AND (g.expires_at IS NULL OR g.expires_at > now())
                )
            );
        """
    )

    # 5. Create user_settings, egress_host_rules, job_packs, and mcp_servers tables with FORCE RLS.
    op.execute(
        f"""
        CREATE TABLE IF NOT EXISTS user_settings (
            owner_id VARCHAR(128) PRIMARY KEY,
            selected_models_by_slot JSONB NOT NULL DEFAULT '{{}}'::jsonb,
            model_endpoints JSONB NOT NULL DEFAULT '{{}}'::jsonb,
            preferences JSONB NOT NULL DEFAULT '{{}}'::jsonb,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );

        CREATE TABLE IF NOT EXISTS egress_host_rules (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            host VARCHAR(255) NOT NULL,
            label VARCHAR(200) NOT NULL DEFAULT '',
            category VARCHAR(48) NOT NULL DEFAULT 'general',
            enabled BOOLEAN NOT NULL DEFAULT true,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_egress_host_rules_owner ON egress_host_rules (owner_id);

        CREATE TABLE IF NOT EXISTS job_packs (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            name VARCHAR(200) NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            version VARCHAR(32) NOT NULL DEFAULT '1.0.0',
            scope VARCHAR(32) NOT NULL DEFAULT 'redline',
            enabled BOOLEAN NOT NULL DEFAULT true,
            manifest_json JSONB NOT NULL DEFAULT '{{}}'::jsonb,
            storage_key VARCHAR(512),
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_job_packs_owner ON job_packs (owner_id);

        CREATE TABLE IF NOT EXISTS mcp_servers (
            id VARCHAR(128) PRIMARY KEY,
            owner_id VARCHAR(128) NOT NULL,
            name VARCHAR(200) NOT NULL,
            url VARCHAR(1024) NOT NULL,
            transport VARCHAR(32) NOT NULL DEFAULT 'streamable_http',
            enabled BOOLEAN NOT NULL DEFAULT true,
            auth_header_encrypted TEXT,
            discovered_tools JSONB NOT NULL DEFAULT '[]'::jsonb,
            allowed_tool_names JSONB NOT NULL DEFAULT '[]'::jsonb,
            health_status VARCHAR(32) NOT NULL DEFAULT 'unknown',
            last_checked_at TIMESTAMPTZ,
            last_error TEXT,
            created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS ix_mcp_servers_owner ON mcp_servers (owner_id);
        """
    )

    for tbl in ("user_settings", "egress_host_rules", "job_packs", "mcp_servers"):
        op.execute(
            f"""
            ALTER TABLE {tbl} ENABLE ROW LEVEL SECURITY;
            ALTER TABLE {tbl} FORCE ROW LEVEL SECURITY;
            DROP POLICY IF EXISTS {tbl}_rls ON {tbl};
            CREATE POLICY {tbl}_rls ON {tbl} FOR ALL
                USING (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker_role}')
                WITH CHECK (owner_id = current_setting('app.current_uid', true) OR current_user = '{worker_role}');
            """
        )


def downgrade() -> None:
    for tbl in ("mcp_servers", "job_packs", "egress_host_rules", "user_settings", "auth_sessions"):
        op.execute(f"DROP TABLE IF EXISTS {tbl} CASCADE;")
