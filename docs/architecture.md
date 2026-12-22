# Architecture

```mermaid
flowchart LR
  Browser -->|"/api/v2/*"| Next["Next.js app"]
  Next -->|proxy| API["FastAPI backend"]
  Next -.->|"no LENZ_BACKEND_URL"| Preview["In-process preview"]
  API --> PG[("Postgres 17")]
  API --> QD[("Qdrant")]
  API --> RD[("Redis 7")]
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
| Frontend | `app/`, `components/`, `lib/` | The Persian interface, browser-side encryption, and the `/api/v2` gateway |
| Backend | `backend/` | The API. Checks access, runs research, and calls models |
| Worker | `backend/worker/` | Ingests documents, syncs vectors every 30 seconds, and deletes orphaned files hourly |
| Postgres | `backend/db/` | The source of truth for everything except file bytes |
| Qdrant | `backend/qdrant_store/` | The search index. It can be rebuilt from Postgres and the blob store |
| Redis | | The job queue, live progress, rate limits and the embedding cache |
| Blob store | `backend/blob_store/` | The original files, on a local volume or S3 |

In the Compose stack only the frontend publishes a port. Everything else stays on an internal network.

## How a request travels

1. The browser calls `/api/v2/...` on the Next.js app with a bearer token.
2. [`route.ts`](../app/api/v2/[...path]/route.ts) checks the path and forwards the request, streaming uploads and server-sent events without buffering them. Other requests time out after 120 seconds.
3. The backend middleware assigns `X-Request-ID`, caps JSON bodies at 10 MB, and applies the rate limit.
4. `require_user` verifies the token and the session behind it.
5. The route opens a `tenant_session`, which sets `app.current_uid` for that one transaction. Postgres row-level security then decides which rows exist for this user.

## Decisions that shape the code

**Postgres decides, Qdrant follows.** A change that affects search writes a row to `vector_sync_outbox` in the same transaction as the change itself. The worker applies it to Qdrant and retries up to five times. Search results are checked against Postgres again before use, so a late sync cannot leak a document.

**Text is stored exactly as written.** Persian and Arabic letters, half-spaces and digits are never normalised in storage. Spelling variants are generated from the query instead. A citation therefore always matches the source.

**Offline is a rule, not a preference.** Workspaces start air-gapped, which limits models to local servers. For uploads and research in a workspace, a request can make the rule stricter but cannot loosen it. [Security](security.md#outbound-requests) lists the routes where this does not hold yet.

**No model is not a failure.** If no model answers, research returns the best passages, and clause review falls back to risk keywords. If the embedding server is down, documents are still indexed for keyword search and the error is recorded.

**One folder per feature.** Each folder in `backend/` holds one feature with its own `router.py`. [`server/v2_api.py`](../backend/server/v2_api.py) puts them together.
