# Backend

The backend is a Python application in [`backend/`](../../backend). One folder holds one feature. It runs as two processes from the same image: the API (`python -m server`) and the worker (`python -m worker`).

Related pages: [overview](overview.md), [data model](data-model.md), [ingestion](ingestion.md), [retrieval](retrieval.md), [security](security.md), [API reference](../reference/api.md).

## Folders

| Folder | Responsibility | Entry file |
| --- | --- | --- |
| `server` | Build the FastAPI app, middleware, health checks, join all routers under `/api/v2` | [app.py](../../backend/server/app.py), [v2_api.py](../../backend/server/v2_api.py) |
| `worker` | Queue jobs, scheduled jobs, the Redis connection, the in-process fallback | [tasks.py](../../backend/worker/tasks.py) |
| `auth` | Sign-up, sign-in, tokens, refresh sessions, passwords | [router.py](../../backend/auth/router.py) |
| `access_control` | Invitations, access rules, share links, compiled member gates | [router.py](../../backend/access_control/router.py) |
| `workspaces` | Workspaces, folder tree, documents, recycle bin | [router.py](../../backend/workspaces/router.py) |
| `global_library` | A person's shared library: documents, folders, storage limit | [router.py](../../backend/global_library/router.py) |
| `ingestion` | Upload, the 7-stage indexing pipeline, embedding index builds | [router.py](../../backend/ingestion/router.py), [pipeline.py](../../backend/ingestion/pipeline.py) |
| `document_register` | What a document is: company, period, basis, contract fields; which document changes which; answers about lists of documents | [router.py](../../backend/document_register/router.py), [read_header.py](../../backend/document_register/read_header.py) |
| `ledger` | Which figure each table cell is, and whether the document's own totals confirm it | [document_facts.py](../../backend/ledger/document_facts.py) |
| `calculation` | Turn a question into a typed request, calculate from the ledger, check, write the answer, keep the run | [run.py](../../backend/calculation/run.py), [compute.py](../../backend/calculation/compute.py) |
| `rag_core` | Parsing, chunking, embedding, scoring, knowledge graph, model client | [\_\_init\_\_.py](../../backend/rag_core/__init__.py) |
| `research` | Retrieval and answer building, streaming, saved threads | [router.py](../../backend/research/router.py), [orchestrator.py](../../backend/research/orchestrator.py) |
| `studio` | Generated outputs made from workspace documents | [router.py](../../backend/studio/router.py) |
| `redline` | Risk review of a document, decisions on clauses, export | [router.py](../../backend/redline/router.py) |
| `full_review` | Read every document of a scope against one criterion, check the quotations, bound what may be missing | [run.py](../../backend/full_review/run.py), [verdict.py](../../backend/full_review/verdict.py) |
| `questionnaires` | Answer a checklist from workspace documents | [router.py](../../backend/questionnaires/router.py) |
| `transforms` | Build new documents from existing files (PDF, spreadsheets) | [router.py](../../backend/transforms/router.py) |
| `web_import` | Fetch a web page or YouTube transcript, SearXNG search | [router.py](../../backend/web_import/router.py) |
| `persian_writing` | Writing rules for prompts and spelling clean-up of model output | [rules.py](../../backend/persian_writing/rules.py), [polish.py](../../backend/persian_writing/polish.py) |
| `domain_profiles` | Domain profiles and layered prompt templates | [router.py](../../backend/domain_profiles/router.py) |
| `job_packs` | Install, export and select job packs | [router.py](../../backend/job_packs/router.py) |
| `settings_store` | Saved settings, model resolution, offline mode, allowed hosts | [router.py](../../backend/settings_store/router.py) |
| `connections` | Saved model servers, connection test, embedding probe, system status | [router.py](../../backend/connections/router.py) |
| `mcp_hub` | MCP servers: tool discovery and invocation | [router.py](../../backend/mcp_hub/router.py) |
| `vault` | Vault keyring, audit events, server indexing opt-in | [router.py](../../backend/vault/router.py) |
| `eval` | Built-in checks of the Persian pipeline and their reports | [router.py](../../backend/eval/router.py), [suite.py](../../backend/eval/suite.py) |
| `db` | ORM schema, migrations, engine, row-level security sessions | [schema.py](../../backend/db/schema.py), [rls.py](../../backend/db/rls.py) |
| `qdrant_store` | Qdrant collections, search filters, the sync outbox | [client.py](../../backend/qdrant_store/client.py) |
| `blob_store` | Uploaded files on local disk or S3, and their garbage collection | [factory.py](../../backend/blob_store/factory.py) |
| `security_guard` | Outbound address checks, rate limits, input validators, secret encryption | [ssrf.py](../../backend/security_guard/ssrf.py) |
| `tests` | Tests that cross folders. Other tests sit in each folder's `tests/` | |

How to run the tests is in the [development guide](../guides/development.md).

## Dependencies between modules

The diagram shows the main imports. `db`, `auth` and `security_guard` are used by most feature folders, so their arrows are left out.

```mermaid
flowchart TD
    server["server"]
    worker["worker"]
    research["research"]
    outputs["studio, redline, questionnaires"]
    ingest["ingestion, transforms"]
    library["workspaces, global_library"]
    access["access_control, vault"]
    settings["settings_store, connections, mcp_hub"]
    profiles["domain_profiles, job_packs"]
    rag["rag_core"]
    writing["persian_writing"]
    qdrant["qdrant_store"]
    blobs["blob_store"]
    base["db, auth, security_guard"]

    server --> research
    server --> outputs
    server --> ingest
    server --> library
    server --> access
    server --> settings
    server --> profiles
    server --> worker
    worker --> ingest
    worker --> qdrant
    worker --> blobs
    worker --> access
    research --> rag
    research --> qdrant
    research --> writing
    research --> profiles
    research --> access
    outputs --> rag
    outputs --> writing
    outputs --> profiles
    outputs --> research
    ingest --> rag
    ingest --> qdrant
    ingest --> blobs
    ingest --> library
    library --> ingest
    access --> library
    settings --> rag
    rag --> qdrant
    qdrant --> base
    rag --> base
```

## How the API process starts

1. [`server/entrypoint.sh`](../../backend/server/entrypoint.sh) runs `alembic upgrade head` when `RUN_DB_MIGRATIONS` is `true`, then starts `python -m server`.
2. [`server/__main__.py`](../../backend/server/__main__.py) starts Uvicorn on `PORT` (8000) with `backend_app(v2_api())`.
3. The lifespan in [`server/v2_api.py`](../../backend/server/v2_api.py) creates the token service, database pool, blob store, Qdrant client (it ensures the default index), Redis client and rate limiter.
4. With `REQUIRE_API_AUTH=false` it also creates one local development user.

`/health` answers `ok`. `/ready` checks PostgreSQL, Qdrant and Redis. The API documentation pages of FastAPI are turned off.

## How the worker starts

[`worker/__main__.py`](../../backend/worker/__main__.py) runs ARQ with `WorkerSettings`. At start it opens a database pool as the worker role (`WORKER_DATABASE_URL`), a blob store, Qdrant and Redis. `ARQ_MAX_JOBS` (8) and `ARQ_MAX_TRIES` (3) set its limits.

| Job | When |
| --- | --- |
| `run_ingestion_job` | Queued by an upload or re-index |
| `run_index_build_job` | Queued when a new embedding index is requested |
| `drain_outbox_cron` | Every 30 seconds: apply queued changes to Qdrant |
| `recompile_ended_gates_cron` | Every 30 seconds: rebuild gates after a temporary rule ends |
| `sweep_stale_jobs_cron` | Every minute: fail ingestion jobs that were lost |
| `resume_index_builds_cron` | Every minute: continue index builds that nobody runs |
| `sweep_blobs_cron` | Every hour: delete orphaned files |

## Without Redis

When `REDIS_URL` is empty the API does the work itself.

| Part | Behaviour |
| --- | --- |
| Ingestion | Runs as tasks in the API process, two at a time |
| Index builds | Run as tasks in the API process |
| Scheduled jobs | A loop in [`worker/in_process.py`](../../backend/worker/in_process.py) runs them every 30 seconds, files hourly |
| Rate limits | Counted in the memory of one process |
| Embedding cache | Off |

The maintenance loop needs `WORKER_DATABASE_URL`. Without it none of the scheduled jobs run. If Redis is configured but unreachable, rate limits fall back to memory, and a new ingestion job fails with status 503.
