#!/bin/sh
# Run end-to-end tests on throwaway servers. Nothing here touches your own database or documents.
#   sh docs/superpowers/plans/e2e.sh tests/test_ledger_end_to_end.py    from the repository root
#   sh docs/superpowers/plans/e2e.sh stop                               remove the servers
set -eu
PG=lenz-plan-pg QD=lenz-plan-qdrant
if [ "${1:-}" = stop ]; then docker rm -f "$PG" "$QD"; exit; fi
cd "$(dirname "$0")/../../../backend"

running() { [ "$(docker inspect -f '{{.State.Running}}' "$1" 2>/dev/null)" = true ]; }
running "$PG" || docker run -d --rm --name "$PG" -p 127.0.0.1:55433:5432 \
  -e POSTGRES_DB=lenz_research -e POSTGRES_USER=lenz_admin -e POSTGRES_PASSWORD=ci-admin postgres:19-alpine >/dev/null
running "$QD" || docker run -d --rm --name "$QD" -p 127.0.0.1:56335:6333 -p 127.0.0.1:56336:6334 \
  -e QDRANT__SERVICE__API_KEY=ci-qdrant qdrant/qdrant:v1.21.0-unprivileged >/dev/null
# The server restarts once while it sets itself up, so ask over the network address, which opens last.
until docker exec "$PG" pg_isready -q -h 127.0.0.1 -U lenz_admin; do sleep 1; done

# A database of its own for every run, so that one run cannot spoil the next.
DB="run_$(date +%s)_$$"
docker exec "$PG" createdb -U lenz_admin "$DB"
docker exec -i -e POSTGRES_DB="$DB" -e POSTGRES_USER=lenz_admin -e LENZ_APP_DB_USER=lenz_app \
  -e LENZ_APP_DB_PASSWORD=ci-app -e LENZ_WORKER_DB_USER=lenz_worker -e LENZ_WORKER_DB_PASSWORD=ci-worker \
  "$PG" sh < db/postgres_init.sh >/dev/null
HOST=127.0.0.1:55433
export DATABASE_URL="postgresql+asyncpg://lenz_app:ci-app@$HOST/$DB"
export DATABASE_MIGRATION_URL="postgresql+asyncpg://lenz_admin:ci-admin@$HOST/$DB"
export WORKER_DATABASE_URL="postgresql+asyncpg://lenz_worker:ci-worker@$HOST/$DB"
export QDRANT_URL=http://127.0.0.1:56335 QDRANT_GRPC_PORT=56336 QDRANT_PREFER_GRPC=false QDRANT_API_KEY=ci-qdrant
BLOB_STORAGE_DIR="$(mktemp -d)"
export BLOB_STORAGE_DIR STORAGE_BACKEND=local AUTH_TOKEN_SECRET=ci-only-secret-with-more-than-32-characters LENZ_E2E=1
# A slow answer of a busy computer is not a defect.
export QDRANT_TIMEOUT_SECONDS=90
unset REDIS_URL
uv run alembic -c db/alembic.ini upgrade head 2>&1 | tail -1
uv run pytest -q "$@"
