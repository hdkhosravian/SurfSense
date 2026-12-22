#!/bin/sh
# Runs the database migrations when asked, then hands the process to the backend.
set -e
if [ "$(echo "${RUN_DB_MIGRATIONS:-false}" | tr '[:upper:]' '[:lower:]')" = "true" ]; then
    alembic -c db/alembic.ini upgrade head
fi
exec python -m server
