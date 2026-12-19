#!/bin/sh
# Runs once on fresh Postgres 17 volume creation to provision least-privilege NOBYPASSRLS roles.
set -e

WORKER_USER="${LENZ_WORKER_DB_USER:-lenz_worker}"
WORKER_PASSWORD="${LENZ_WORKER_DB_PASSWORD:-${LENZ_APP_DB_PASSWORD}}"

psql -v ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" \
    -v app_user="$LENZ_APP_DB_USER" \
    -v app_pass="$LENZ_APP_DB_PASSWORD" \
    -v worker_user="$WORKER_USER" \
    -v worker_pass="$WORKER_PASSWORD" \
    -v db_name="$POSTGRES_DB" <<-'EOSQL'
SELECT set_config('lenz.init_app_user', :'app_user', false);
SELECT set_config('lenz.init_app_pass', :'app_pass', false);
SELECT set_config('lenz.init_worker_user', :'worker_user', false);
SELECT set_config('lenz.init_worker_pass', :'worker_pass', false);
SELECT set_config('lenz.init_db_name', :'db_name', false);

DO $$
DECLARE
    v_app_user text := current_setting('lenz.init_app_user');
    v_app_pass text := current_setting('lenz.init_app_pass');
    v_worker_user text := current_setting('lenz.init_worker_user');
    v_worker_pass text := current_setting('lenz.init_worker_pass');
    v_db_name text := current_setting('lenz.init_db_name');
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = v_app_user) THEN
        EXECUTE format(
            'CREATE ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS',
            v_app_user,
            v_app_pass
        );
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = v_worker_user) THEN
        EXECUTE format(
            'CREATE ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS',
            v_worker_user,
            v_worker_pass
        );
    END IF;

    EXECUTE format('GRANT CONNECT ON DATABASE %I TO %I, %I', v_db_name, v_app_user, v_worker_user);
    EXECUTE format('GRANT USAGE ON SCHEMA public TO %I, %I', v_app_user, v_worker_user);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO %I, %I', v_app_user, v_worker_user);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO %I, %I', v_app_user, v_worker_user);
    EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO %I, %I', v_app_user, v_worker_user);
END
$$;
EOSQL

