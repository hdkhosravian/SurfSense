# Operations

This guide covers the Docker Compose deployment in [docker-compose.yml](../../docker-compose.yml). The project name is `lenz-research`.

## Services

| Service | Role | Data volume |
|---|---|---|
| `frontend` | Next.js. The only published port | none |
| `backend` | API. Runs migrations at start | `blob_data` |
| `worker` | Ingestion, index builds, cleanup | `blob_data` |
| `postgres` | All records and document text | `pg_data` |
| `qdrant` | Search vectors | `qdrant_data` |
| `redis` | Queue, rate limits, cache | `redis_data` |

## Deploy

1. Set the secrets in `.env`, as in [Getting started](../getting-started.md#1-set-the-secrets).
2. Run `docker compose up -d --build`.
3. Create the administrator account at once. The first visitor can claim a new installation.
4. Put a TLS-terminating reverse proxy in front of the frontend port. Compose does not provide HTTPS.

For the proxy:

- Keep `AUTH_COOKIE_SECURE=true`.
- Do not buffer `/api/v2/research/stream`, or the answer arrives all at once.
- Allow uploads of at least 50 MB.
- Append or overwrite `X-Forwarded-For`, and set `TRUST_PROXY_HOPS` to the number of proxies that do so.
- Set `NEXT_FRONTEND_URL` to the public address.

The port is published on all host interfaces. Block it in the firewall if only the proxy should reach it.

## Upgrade and migrations

1. Back up (below).
2. Update the source.
3. Run `docker compose up -d --build`.
4. Check `docker compose ps` and `docker compose logs backend`.

The backend applies new migrations before it starts. If a migration fails, the backend does not start and the log shows why. Migrations are not reverted for you: to go back, restore the backup and build the earlier source.

A new PostgreSQL major version cannot read the old `pg_data` volume. Move the data with a dump and restore before you change the image.

## Backup and restore

Back up the four volumes and `.env` together. `.env` holds the secrets: `AUTH_TOKEN_SECRET` or `MCP_CREDENTIAL_KEY` is needed to read stored MCP authorization headers. Store it safely, apart from the data if you can.

### Back up

Stop the stack first, so that the copies match each other.

```bash
docker compose stop
mkdir -p backup
for v in pg_data qdrant_data redis_data blob_data; do
  docker run --rm -v "lenz-research_$v:/data:ro" -v "$PWD/backup:/backup" \
    alpine tar czf "/backup/$v.tgz" -C /data .
done
docker compose start
```

With `STORAGE_BACKEND=s3`, uploaded files are in the bucket, not in `blob_data`. Back up the bucket too.

### Restore

**This deletes the current data in the four volumes.** Check that the backup files exist before you start.

```bash
docker compose down
docker compose up --no-start
for v in pg_data qdrant_data redis_data blob_data; do
  docker run --rm -v "lenz-research_$v:/data" -v "$PWD/backup:/backup:ro" \
    alpine sh -c "test -f /backup/$v.tgz && find /data -mindepth 1 -delete && tar xzf /backup/$v.tgz -C /data"
done
docker compose up -d
```

Use the `.env` of the same installation. Database passwords are stored in the data.

## Health checks

| Service | Check |
|---|---|
| `backend` | `GET /ready`: database, vector store and Redis. `503` if one fails |
| `worker` | The worker's health key in Redis |
| `frontend` | `GET /api/v2/system/status` answers. It answers even when a service is degraded |
| `postgres` | `pg_isready` |
| `qdrant` | `GET /readyz` |
| `redis` | `ping` |

To see service status from outside, open `/api/v2/system/status` and read `status` and `backendStatus`. The settings screen shows the same under **عمومی و منابع**.

## Logs

```bash
docker compose ps
docker compose logs -f backend worker
```

Each container keeps three log files of 10 MB. There is no log-level variable. API responses carry `X-Request-ID`, but the application does not write it to the logs.

The security log of a user is in the app, under **مرکز امنیت**.

## Background work

The worker also runs scheduled jobs:

| Job | How often |
|---|---|
| Apply pending vector updates | every 30 seconds |
| Restore access after a temporary rule ends | every 30 seconds |
| Mark lost ingestion jobs as failed | every minute |
| Resume index builds | every minute |
| Remove unused files | hourly |

## Common failures

| Symptom | Likely cause | What to do |
|---|---|---|
| Compose says `set ... in .env` | A required secret is empty | Fill it in |
| Backend restarts at first start with a database connection error | A password has characters that break a URL, or `.env` passwords differ from those in an old volume | Use hexadecimal passwords. Change a role password inside PostgreSQL, not only in `.env` |
| Signed out after each reload | Secure cookie over plain HTTP | Use HTTPS, or set `AUTH_COOKIE_SECURE=false` |
| Documents stay queued | The worker is not running or cannot reach Redis | `docker compose logs worker`. After the job timeout the document is marked failed: index it again |
| Answers are only excerpts | No model answers | Open the models tab: it shows the model of each role and why it is blocked. Raise `MODEL_TIMEOUT_SECONDS` for slow models |
| A model host is refused | It is not allowed | Add it in the network tab. Check the `ALLOWED_*` lists. A private address needs `ALLOW_PRIVATE_NETWORK_ENDPOINTS=true` or an `ALLOWED_*` entry |
| Search finds only exact words | No embedding model, or it does not answer | Build an index in the Persian engine tab |
| Long review or generation fails with `502` after two minutes | The Next.js proxy limit of 120 seconds | Use a faster model or fewer documents. `MODEL_TIMEOUT_SECONDS` does not raise this limit |
| `429` | Rate or password-attempt limit | Wait. Behind a proxy, check `TRUST_PROXY_HOPS` |
| Uploads return `503` | Redis is down or full (512 MB, no eviction) | Check `docker compose logs redis` |

## Container hardening

In place:

- Only the frontend publishes a port. The other services share a private bridge network.
- `no-new-privileges` on every service.
- All Linux capabilities dropped on `backend`, `worker`, `frontend` and `qdrant`.
- `backend`, `worker` and `frontend` run as user 10001. Qdrant uses its non-root image.
- Redis and Qdrant require a password or key. The application database roles cannot bypass row-level security.
- Stop grace periods let requests and jobs finish.

Not configured, so add them if your environment needs them: TLS, read-only root file systems, memory and CPU limits, and outbound network restrictions at the container level.

See [Security](../architecture/security.md) for how the application protects data.
