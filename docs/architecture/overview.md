# Architecture overview

Lenz Research is a Persian, right-to-left research workspace. A Next.js application serves the interface. A FastAPI backend and a worker process do the work. PostgreSQL holds the records, Qdrant holds the search index, and Redis carries the job queue.

Related pages: [backend](backend.md), [frontend](frontend.md), [data model](data-model.md), [ingestion](ingestion.md), [retrieval](retrieval.md), [security](security.md). Back to the [documentation index](../README.md).

## System context and containers

```mermaid
flowchart LR
    user["Person with a browser"]
    subgraph net["Docker network lenz_internal"]
        frontend["frontend (Next.js)"]
        backend["backend (FastAPI)"]
        worker["worker (ARQ)"]
        postgres[("postgres")]
        qdrant[("qdrant")]
        redis[("redis")]
        blobs[("blob_data volume")]
    end
    models["Model, embedding and reranker services"]
    web["Web pages, SearXNG, MCP servers"]
    s3["S3 storage (optional)"]

    user -->|"HTTP, port 3000"| frontend
    frontend -->|"/api/v2"| backend
    backend --> postgres
    backend --> qdrant
    backend --> redis
    backend --> blobs
    worker --> postgres
    worker --> qdrant
    worker --> redis
    worker --> blobs
    backend --> models
    worker --> models
    backend --> web
    backend -.-> s3
    worker -.-> s3
```

Outbound addresses are checked before use, see [security](security.md). Model services and keys are listed in [configuration](../reference/configuration.md).

## One request, from browser to database

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js route
    participant M as FastAPI middleware
    participant R as Router
    participant A as require_user
    participant P as PostgreSQL

    B->>N: Request to /api/v2 with bearer token
    N->>N: Check and encode each path segment
    N->>M: Forward to LENZ_BACKEND_URL
    M->>M: Request id, JSON size cap, rate limit
    M->>R: Call the matching endpoint
    R->>A: Verify the token
    A->>P: Check the user is active and the session is not revoked
    R->>P: Open tenant_session, set app.current_uid
    P->>P: Apply row-level security
    P-->>R: Only the rows this person may see
    R-->>M: JSON or event stream
    M-->>N: Add security headers
    N-->>B: Same status, cookies and body
```

The code for each step:

- [`app/api/v2/[...path]/route.ts`](../../app/api/v2/[...path]/route.ts) and [`lib/backend-proxy.ts`](../../lib/backend-proxy.ts). The proxy passes cookies, uploads and event streams through. It gives up after 120 seconds, except on event streams.
- [`backend/server/app.py`](../../backend/server/app.py). JSON bodies are limited to 10 MB. Rate limits count per account when the token is valid, otherwise per address.
- [`backend/auth/dependency.py`](../../backend/auth/dependency.py).
- [`backend/db/rls.py`](../../backend/db/rls.py), see [data model](data-model.md#row-level-security).

The full endpoint list is in the [API reference](../reference/api.md).

## Services in docker-compose.yml

The project name is `lenz-research`, defined in [`docker-compose.yml`](../../docker-compose.yml).

| Service | Image or build | Listens on (inside the network) | Volumes | Waits for |
| --- | --- | --- | --- | --- |
| `postgres` | `postgres:19-alpine` | 5432 | `pg_data`, plus `postgres_init.sh` read-only | |
| `qdrant` | `qdrant/qdrant:v1.21.0-unprivileged` | 6333 HTTP, 6334 gRPC | `qdrant_data` | |
| `redis` | `redis:8-alpine` | 6379 | `redis_data` | |
| `backend` | [`backend/server/Dockerfile`](../../backend/server/Dockerfile) | 8000 | `blob_data` | `postgres`, `qdrant`, `redis` healthy |
| `worker` | same image, `python -m worker` | none | `blob_data` | `backend` healthy |
| `frontend` | [`Dockerfile`](../../Dockerfile) | 3000 | none | `backend` healthy |

- Only `frontend` publishes a host port: `FRONTEND_PORT`, 3000 by default.
- All services join one bridge network, `lenz_internal`.
- Every service sets `no-new-privileges`. `qdrant`, `backend`, `worker` and `frontend` also drop all Linux capabilities.
- The backend applies database migrations at start, because Compose sets `RUN_DB_MIGRATIONS=true`.
- `postgres_init.sh` creates the two application roles. It runs only when the database volume is new.
- Redis runs with an append-only file, a 512 MB limit and the `noeviction` policy.

To start and run the stack, see [getting started](../getting-started.md) and [operations](../guides/operations.md).

## Preview mode

When `LENZ_BACKEND_URL` is not set, the Next.js route answers `/api/v2/*` itself with sample data from [`lib/v2-preview-runtime`](../../lib/v2-preview-runtime/router.ts). This is what `npm run dev` gives without a backend. The status endpoint reports `preview`, and state is kept in a JSON file (`/tmp/lenz-v2-preview-state.json` unless `LENZ_PREVIEW_STATE_FILE` says otherwise). A value that is set but is not a valid http address does not fall back to sample data: the proxy answers 503.
