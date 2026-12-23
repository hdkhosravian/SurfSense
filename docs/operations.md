# Operations

## Services

`docker compose up -d --build` starts `postgres`, `qdrant`, `redis`, `backend`, `worker` and `frontend`. Only `frontend` publishes a port. The backend applies database migrations when it starts.

No service may gain rights after it starts (`no-new-privileges`). Qdrant, the backend, the worker and the interface run as ordinary users with every Linux capability dropped. Postgres and Redis start as root only to hand their data folder to their own user, then drop to it.

## Before others use it

1. Put a reverse proxy with HTTPS in front of the frontend, and keep `AUTH_COOKIE_SECURE=true`.
2. Keep `TRUST_PROXY_HOPS=1` for one proxy, and make sure that proxy adds the visitor's address to `X-Forwarded-For`. Without a proxy, visitors can fake that header and avoid rate limits.
3. Turn off response buffering in the proxy, or streamed answers arrive all at once. Allow bodies of 50 MB.
4. Create the administrator account immediately. Until it exists, anyone who opens the page can create it.
5. Set the `ALLOWED_*_HOSTS` lists to the servers you use.

## Health

The backend answers these inside the Compose network:

| Path | Meaning |
|---|---|
| `/health` | The process is running |
| `/ready` | Postgres, Qdrant and Redis answer. Returns `503` if one does not |

`GET /api/v2/system/status` gives the same picture from outside, without signing in. The frontend health check uses it.

The worker answers no requests. It leaves a sign of life in Redis every 30 seconds, and its Compose health check looks for that. It stops when it loses Redis, and Compose starts it again.

## Logs

```bash
docker compose logs -f backend worker
```

Every response carries `X-Request-ID`. Search the backend log for it.

## Back up

Postgres and the stored files matter. Qdrant can be rebuilt by reindexing, and Redis holds only temporary data.

Stop writes first so that both copies match:

```bash
docker compose stop frontend backend worker
docker compose exec -T postgres pg_dump -U lenz_admin -Fc lenz_research > lenz.dump
docker compose run --rm --no-deps -T --entrypoint tar backend -C /data -cf - blobs > blobs.tar
docker compose start backend worker frontend
```

Keep `.env` with the backup, in a safe place. Without the same `MCP_CREDENTIAL_KEY` or `AUTH_TOKEN_SECRET`, stored credentials cannot be read. With S3 storage, back up the bucket instead of `blobs.tar`.

Test a restore on another machine before you depend on it. This procedure has not been tested as part of the project.

## Upgrade

Back up, pull the new code, then run `docker compose up -d --build`. Migrations run by themselves. To go back after a migration, restore the backup.

The images moved to Postgres 19, Qdrant 1.21 and Redis 8 in December 2026. A new installation needs nothing. A volume from the older images does:

- Postgres does not open the files of an older major version, and since version 18 the image keeps its data under `/var/lib/postgresql` in a folder named after the version. Dump the database with the old image, remove the `pg_data` volume, start the new image and restore the dump.
- Qdrant only reads the storage of the minor version before it. Remove the `qdrant_data` volume and reindex the documents; nothing in Qdrant is the only copy. The Qdrant image is now the one that does not run as root, so it could not write to a volume that the older image made in any case.
- Redis 8 reads the files of Redis 7.

## Problems

| What you see | Likely cause |
|---|---|
| Compose stops with `set ... in .env` | A [required value](configuration.md#required) is empty |
| Signing in works, but reloading signs you out | `AUTH_COOKIE_SECURE=true` on plain `http://` |
| Everyone is signed out after a restart | `AUTH_TOKEN_SECRET` is shorter than 32 characters |
| `password authentication failed` after editing `.env` | The database keeps the passwords from its first start |
| `BACKEND_UNREACHABLE` | The backend is stopped or still starting |
| Uploads stay in progress | The worker is not running |
| Answers are only lists of passages | No model is connected; see [models](configuration.md#models) |
| Search misses synonyms | No embedding model, so search uses keywords only |
| Qdrant uses much memory or is killed | Many different embedding models: each model has three collections of about 85 MB before any document is added. People who use the same model share them |
| `429` for everyone at once | The proxy does not send `X-Forwarded-For`, or `TRUST_PROXY_HOPS` is lower than the number of proxies |
