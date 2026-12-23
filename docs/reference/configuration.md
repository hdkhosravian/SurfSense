# Configuration

Settings come from environment variables. For Docker, put them in `.env` next to `docker-compose.yml`. Start from [.env.example](../../.env.example).

Compose passes only the variables that [docker-compose.yml](../../docker-compose.yml) names. A variable marked **no** in the Compose column has no effect from `.env` alone: add it to the `environment` block of the service.

"Default" is the value when you set nothing. Where Compose and the code differ, both are given. What people choose in the settings screen (models, offline mode, allowed hosts) is stored in the database, not here.

## Required with Compose

| Variable | Meaning |
|---|---|
| `POSTGRES_ADMIN_PASSWORD` | Database administrator. Used for setup and migrations |
| `POSTGRES_APP_PASSWORD` | Role of the API and worker |
| `POSTGRES_WORKER_PASSWORD` | Role of the worker's system jobs |
| `QDRANT_API_KEY` | Key of the vector store |
| `REDIS_PASSWORD` | Password of Redis |
| `AUTH_TOKEN_SECRET` | Signs access tokens. At least 32 characters. Without it (outside Compose), a random one is made at each start and sign-ins do not survive a restart |

Database roles are created once, on an empty database volume. Changing a database user name or password in `.env` later does not change the role.

## Database

| Variable | Default | Compose | Meaning |
|---|---|---|---|
| `POSTGRES_DB` | `lenz_research` | yes | Database name |
| `POSTGRES_ADMIN_USER` | `lenz_admin` | yes | Administrator role |
| `POSTGRES_APP_USER` | `lenz_app` | yes | Application role |
| `POSTGRES_WORKER_USER` | `lenz_worker` | yes | Worker role. Migrations read it too |
| `DATABASE_URL` | built by Compose | fixed | Connection of the application role |
| `WORKER_DATABASE_URL` | built by Compose; code falls back to `DATABASE_URL` | fixed | Connection for worker system jobs. Without it, deletions do not reach Qdrant or the file store |
| `DATABASE_MIGRATION_URL` | built by Compose; falls back to `DATABASE_URL` | fixed | Connection used by migrations |
| `RUN_DB_MIGRATIONS` | `false`; Compose `true` on the backend | fixed | Run migrations before the server starts |
| `DB_POOL_SIZE` | `15` | no | Connection pool size |
| `DB_MAX_OVERFLOW` | `25` | no | Extra connections above the pool |
| `DB_STATEMENT_TIMEOUT_MS` | `30000` | no | Longest statement |
| `DB_ECHO_SQL` | `false` | no | Log SQL |
| `LENZ_APP_DB_USER`, `LENZ_APP_DB_PASSWORD` | set from the `POSTGRES_APP_*` values | fixed | Read by the script that creates roles |
| `LENZ_WORKER_DB_USER`, `LENZ_WORKER_DB_PASSWORD` | set from the `POSTGRES_WORKER_*` values | fixed | Read by the script that creates roles |

## Vector store

| Variable | Default | Compose | Meaning |
|---|---|---|---|
| `QDRANT_URL` | empty (no vector store); Compose `http://qdrant:6333` | fixed | Qdrant address |
| `QDRANT_GRPC_PORT` | `6334` | fixed | gRPC port |
| `QDRANT_PREFER_GRPC` | `true` | fixed | Use gRPC |
| `QDRANT_DEFAULT_INDEX_ID` | `default_v1` | yes | Name of the shared default index |
| `QDRANT_DEFAULT_DIMENSIONS` | `768` | yes | Vector size of the default index |
| `QDRANT_TIMEOUT_SECONDS` | `15` | no | Request timeout |

## Queue and ingestion

| Variable | Default | Compose | Meaning |
|---|---|---|---|
| `REDIS_URL` | built by Compose. Empty outside it: the API runs jobs itself. The worker falls back to `redis://redis:6379/0` | fixed | Queue, rate limits and cache |
| `ARQ_MAX_JOBS` | `8` | worker | Jobs at once |
| `ARQ_JOB_TIMEOUT_SECONDS` | `600` | worker | Time limit of an ingestion job |
| `ARQ_MAX_TRIES` | `3` | worker | Attempts per job |
| `RAG_MAX_VLM_PAGES` | `120` | worker | Most PDF pages per document that the vision model reads |

The backend does not receive the four worker variables from Compose.

## File storage

| Variable | Default | Compose | Meaning |
|---|---|---|---|
| `STORAGE_BACKEND` | `local` | yes | `local` or `s3` |
| `BLOB_STORAGE_DIR` | `/data/blobs` | fixed | Folder for local storage |
| `S3_BUCKET` | empty | yes | Required with `s3` |
| `S3_ENDPOINT_URL` | empty | yes | For S3-compatible services |
| `S3_REGION` | `us-east-1` | yes | Region |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | empty | yes | Credentials |
| `BLOB_GC_GRACE_HOURS` | `24` | no | Wait before an unused file is removed |
| `BLOB_STAGING_TTL_HOURS` | `2` | no | Age at which unfinished uploads are removed |

## Sign-in

| Variable | Default | Compose | Meaning |
|---|---|---|---|
| `REQUIRE_API_AUTH` | `true` | backend | `false` lets anyone act as a development administrator. Never on a shared server |
| `DEV_FALLBACK_UID` | `local-dev-user` | no | ID of that development user |
| `ALLOW_SELF_REGISTRATION` | `false` | backend | Let people create accounts |
| `AUTH_COOKIE_SECURE` | code `auto`; Compose `true` | backend | `true`, `false`, or `auto` (follows the request scheme) |
| `MAX_AUTH_AGE_SECONDS` | `600` (at least 60) | backend | How recent a sign-in must be for sensitive actions |
| `ACCESS_TOKEN_TTL_SECONDS` | `1800` (300 to 86400) | no | Access token lifetime |
| `REFRESH_TOKEN_TTL_DAYS` | `30` (1 to 90) | no | Refresh token lifetime |
| `MCP_CREDENTIAL_KEY` | empty: derived from `AUTH_TOKEN_SECRET` | backend | Encrypts stored MCP authorization headers. Changing the key in use makes them unreadable |

## Models

| Variable | Default | Compose | Meaning |
|---|---|---|---|
| `OPENAI_COMPATIBLE_BASE_URL` | empty | yes | Default text model server. Its host is allowed for model calls |
| `OPENAI_COMPATIBLE_API_KEY` | empty | yes | Sent only to that exact scheme, host and port |
| `VLM_BASE_URL` | falls back to the text model server | yes | Vision model server |
| `EMBEDDING_BASE_URL` | falls back to `OPENAI_COMPATIBLE_BASE_URL` | yes | Embedding server |
| `EMBEDDING_API_KEY` | empty | yes | Key for that server |
| `RERANKER_BASE_URL` | empty | yes | Rerank server |
| `RERANKER_API_KEY` | empty | yes | Key for that server |
| `GEMINI_API_KEY` | empty | yes | Turns Gemini on. Not used while offline |
| `GEMINI_DEFAULT_MODEL` | `gemini-2.5-flash` | yes | Gemini model for text |
| `GEMINI_VLM_MODEL` | `gemini-2.5-flash` | yes | Gemini model for page images |
| `MODEL_TIMEOUT_SECONDS` | `120` | yes | Timeout of a model call. Raise it for slow local models |

## Outbound network

Each list is comma-separated host names. `*.example.org` matches subdomains. An empty list sets no operator limit. When set, a list limits what users can allow in the settings screen; `ALLOWED_OUTBOUND_HOSTS` is added to each of the other lists.

| Variable | Compose | Applies to |
|---|---|---|
| `ALLOWED_OUTBOUND_HOSTS` | yes | All outbound calls |
| `ALLOWED_LLM_HOSTS` | yes | Text and vision models |
| `ALLOWED_EMBEDDING_HOSTS` | yes | Embedding servers |
| `ALLOWED_RERANKER_HOSTS` | yes | Rerank servers |
| `ALLOWED_WEB_IMPORT_HOSTS` | backend | Web import |
| `ALLOWED_SEARXNG_HOSTS` | backend | SearXNG |
| `ALLOWED_MCP_HOSTS` | backend | MCP servers |

| Variable | Default | Compose | Meaning |
|---|---|---|---|
| `ALLOW_PRIVATE_NETWORK_ENDPOINTS` | `false` | yes | Allow private and loopback addresses on every outbound call, including web import. Turn it on only if you trust all users |
| `SEARXNG_BASE_URL` | empty | backend | Default web search server |
| `TRUST_PROXY_HOPS` | code `0`; Compose `1` | backend | How many proxies to trust in `X-Forwarded-For`, for rate limits |
| `NEXT_FRONTEND_URL` | code none; Compose `http://localhost:3000` | backend | Extra CORS origins, comma-separated |

## Frontend

| Variable | Default | Compose | Meaning |
|---|---|---|---|
| `LENZ_BACKEND_URL` | empty: [preview mode](../getting-started.md#preview-mode-without-a-backend); Compose `http://backend:8000` | fixed | Address of the backend, read by the Next.js server |
| `FRONTEND_PORT` | `3000` | yes | Published host port |
| `PORT` | `8000` | fixed | Port of the backend process |
| `NODE_ENV` | set by Next.js | no | `production` adds HSTS and a stricter content policy |

## Preview mode only

These are read by the sample backend inside Next.js, when `LENZ_BACKEND_URL` is empty.

| Variable | Default | Meaning |
|---|---|---|
| `LENZ_PREVIEW_STATE_FILE` | `/tmp/lenz-v2-preview-state.json` | Where sample data is saved |
| `AUTH_TOKEN_SECRET` | a fixed local value | Signs preview tokens |
| `ALLOW_SELF_REGISTRATION` | `true` | Let people create accounts |
| `ALLOWED_OUTBOUND_HOSTS`, `ALLOWED_WEB_IMPORT_HOSTS`, `ALLOWED_LLM_HOSTS`, `ALLOWED_MCP_HOSTS` | empty | Host limits for the address checks |
| `SEARXNG_BASE_URL` | empty | Web search server |

## Tests only

| Variable | Meaning |
|---|---|
| `LENZ_E2E` | `1` runs the tests that need real Postgres and Qdrant |
| `LENZ_EVAL_EMBEDDING_URL`, `LENZ_EVAL_EMBEDDING_MODEL`, `LENZ_EVAL_EMBEDDING_DIMENSIONS` | Measure retrieval with a real embedding model |
| `LENZ_EVAL_RERANKER_URL`, `LENZ_EVAL_RERANKER_MODEL` | Also measure a reranker |
| `UPDATE_API_FIELDS` | `1` rewrites `lib/api-fields.json` |
| `UPDATE_STAGE_PROMPTS` | `1` rewrites `lib/domain-profiles/stage-prompts.json` |
