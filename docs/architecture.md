# Architecture

```mermaid
flowchart LR
  Browser -->|"/api/v2/*"| Next["Next.js app"]
  Next -->|proxy| API["FastAPI backend"]
  Next -.->|"no LENZ_BACKEND_URL"| Preview["In-process preview"]
  API --> PG[("Postgres 19")]
  API --> QD[("Qdrant")]
  API --> RD[("Redis 8")]
  API --> Blob[("Blob store")]
  API --> LLM["Model servers"]
  RD --> Worker["ARQ worker"]
  Worker --> PG
  Worker --> QD
  Worker --> Blob
  Worker --> LLM
```

## Parts

| Part | Code | Job |
|---|---|---|
| Frontend | `app/`, `components/`, `lib/` | The Persian interface, the key vault, and the `/api/v2` gateway |
| Backend | `backend/` | The API. Checks access, runs research, and calls models |
| Worker | `backend/worker/` | Ingests documents, syncs vectors every 30 seconds, fails lost jobs, and deletes orphaned files hourly |
| Postgres | `backend/db/` | The source of truth for everything except file bytes |
| Qdrant | `backend/qdrant_store/` | The search index. It can be rebuilt from Postgres and the blob store |
| Redis | [`queue.py`](../backend/worker/queue.py) | The job queue, rate limits and the embedding cache. See [below](#why-one-redis) |
| Blob store | `backend/blob_store/` | The original files, on a local volume or S3 |

In the Compose stack only the frontend publishes a port. Everything else stays on an internal network.

## How a request travels

1. The browser calls `/api/v2/...` on the Next.js app with a bearer token.
2. [`route.ts`](../app/api/v2/[...path]/route.ts) checks the path and forwards the request, streaming uploads and server-sent events without buffering them. Other requests time out after 120 seconds.
3. The backend middleware assigns `X-Request-ID`, caps JSON bodies at 10 MB, and applies the rate limit.
4. `require_user` verifies the token and the session behind it.
5. The route opens a `tenant_session`, which sets `app.current_uid` for that one transaction. Postgres row-level security then decides which rows exist for this user.

## Decisions that shape the code

**Postgres decides, Qdrant follows.** A change that affects search writes a row to `vector_sync_outbox` in the same transaction as the change itself. The worker applies it to Qdrant, in order for each document. A change that fails is tried again after 30 seconds, then after longer pauses of up to an hour, until it works. Search results are checked against Postgres again before use, so a late sync cannot leak a document.

**Text is stored exactly as written.** Persian and Arabic letters, half-spaces and digits are never normalised in storage. Spelling variants are generated from the query instead. A citation therefore always matches the source.

**Offline is a rule, not a preference.** Workspaces start air-gapped, which limits models to local servers. A request can make the rule stricter but cannot loosen it. See [security](security.md#outbound-requests).

**No model is not a failure.** If no model answers, research returns the best passages, and clause review falls back to risk keywords. If the embedding server is down, documents are still indexed for keyword search and the error is recorded.

**One folder per feature.** Each folder in `backend/` holds one feature with its own `router.py`. [`server/v2_api.py`](../backend/server/v2_api.py) puts them together.

## Why one Redis

The queue, the rate limits and the embedding cache share one Redis, because a second server would only protect the queue from the cache. The code does that instead:

- **The queue comes first.** Redis runs with `noeviction`, since an evicted job would be lost. The cache stops writing when half of `maxmemory` is in use, so it cannot fill the server and block uploads.
- **Vectors are stored as 32-bit numbers.** One vector of 768 numbers takes about 3.7 KB.
- **Clients connect on first use**, with limits of five seconds. The API can start before Redis and recovers when Redis restarts. Meanwhile uploads answer `503`, rate limits are counted in each process with a warning in the log, and the cache is skipped.
- **Progress lives in Postgres only.** The interface asks for it every three seconds, so nothing is lost when a connection drops.
- **An index build is a task of the worker, not a queue job with a long limit.** arq locks every job of a killed worker for as long as its slowest job may run. With this rule another worker continues after about 11 minutes, not a day. The build itself resumes from the database once it has been silent for ten minutes.

## Why the server can read documents

Search, table calculations, quotations and exports all run on the server and need the text. Encrypting documents in the browser would switch those off, so the [vault](security.md#vault) does not claim to do it. Personal data is not masked at upload either, because an answer must quote its source word for word. To keep text away from outside models, use offline mode; to protect the disks, encrypt them.
