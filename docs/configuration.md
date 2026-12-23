# Configuration

Compose reads `.env` from the repository root. Start from `.env.example`. Never commit `.env`.

## Required

| Variable | Purpose |
|---|---|
| `POSTGRES_ADMIN_PASSWORD` | Database owner, used for migrations |
| `POSTGRES_APP_PASSWORD` | Role used by the API |
| `POSTGRES_WORKER_PASSWORD` | Role used by the worker |
| `QDRANT_API_KEY` | Search index |
| `REDIS_PASSWORD` | Queue and rate limits |
| `AUTH_TOKEN_SECRET` | Signs access tokens. At least 32 characters |

The passwords become part of connection URLs, so use letters and digits only, for example from `openssl rand -hex 32`. The three Postgres passwords take effect when the database volume is first created; changing them later in `.env` does not change the database.

## Models

Each person chooses models in **Settings**. The first list on the "مدل‌ها و اتصال‌ها" tab comes from the server and names the model that serves each feature in the open workspace.

| Model | Used for | Where to set it |
|---|---|---|
| Answer | Answers, the atelier, clause review and questionnaires | "مدل‌ها و اتصال‌ها": add a connection, test it, then choose it and a model name |
| Helper | Planning a question, context lines, extracting entities, and reranking by a language model | Same tab. Without one, the answer model does this work |
| Vision | Damaged PDF pages | Same tab |
| Reranker | Ordering the passages found | Same tab. A `/rerank` server, or the helper model |
| Embedding | Vectors for search | "موتور فارسی". A change [builds a new index](ingestion.md#changing-the-embedding-model) |

A workspace uses the settings of its owner, also when a member asks the question. Without a choice, the server's own addresses in the table below apply.

The address must be reachable from the backend container, such as `http://host.docker.internal:11434/v1` for Ollama on the Docker host. On Linux, that name also needs an `extra_hosts` entry for the `backend` and `worker` services. For a model server on another machine, add its address to `ALLOWED_LLM_HOSTS` and `ALLOWED_EMBEDDING_HOSTS`. The host must also be on in the person's own list, under "امنیت و شبکه".

Keys for model servers stay on the server. The settings screen has no field for them.

For Gemini, set `GEMINI_API_KEY`, choose Gemini in settings, and turn offline mode off for the workspace. Document text then leaves your network.

### Override for one workspace

`PATCH /api/v2/workspaces/{id}` accepts a `ragConfig` with these keys. They win over the owner's settings in that workspace. An address and a model name replace each other as a pair, so set both.

| Workspace key | Meaning |
|---|---|
| `llmBaseUrl`, `llmModelId` | Answer model |
| `utilityLlmBaseUrl`, `utilityLlmModelId` | Helper model |
| `vlmBaseUrl`, `vlmModelId` | Vision model |
| `rerankerBaseUrl`, `rerankerModelId` | Reranker |
| `enableLlmRerank` | `true` lets the helper model rerank when there is no reranker |
| `embeddingBaseUrl`, `embeddingModelId`, `embeddingRunnerKind` | Embedding model for the shared default index. Ignored once the owner has an index of their own |
| `topK`, `parentMaxTokens` | Search tuning |

| Variable | Default | Purpose |
|---|---|---|
| `OPENAI_COMPATIBLE_BASE_URL` | | Used when nobody chose a server |
| `OPENAI_COMPATIBLE_API_KEY` | | Sent only to that exact address |
| `EMBEDDING_BASE_URL`, `EMBEDDING_API_KEY` | | The same, for embeddings |
| `RERANKER_BASE_URL`, `RERANKER_API_KEY` | | The key is sent only to this address |
| `VLM_BASE_URL` | | Vision model address |
| `GEMINI_API_KEY` | | Turns Gemini on for workspaces that are not air-gapped |
| `GEMINI_DEFAULT_MODEL`, `GEMINI_VLM_MODEL` | `gemini-2.5-flash` | |
| `SEARXNG_BASE_URL` | | Web search server, for people who did not save their own |

## Sign-in

| Variable | Default | Purpose |
|---|---|---|
| `AUTH_COOKIE_SECURE` | `true` | Set `false` only when serving plain `http://` |
| `ALLOW_SELF_REGISTRATION` | `false` in Compose | Lets anyone create an account |
| `MAX_AUTH_AGE_SECONDS` | `600` | How recent a sign-in must be for sensitive actions |
| `MCP_CREDENTIAL_KEY` | `AUTH_TOKEN_SECRET` | Encrypts stored credentials |
| `REQUIRE_API_AUTH` | `true` | `false` is for local development only |

## Network

| Variable | Default | Purpose |
|---|---|---|
| `FRONTEND_PORT` | `3000` | The only published port |
| `NEXT_FRONTEND_URL` | `http://localhost:3000` | Extra origin allowed by CORS |
| `TRUST_PROXY_HOPS` | `1` in Compose | How many of your proxies add to `X-Forwarded-For`. The frontend does not count, because it passes the header on unchanged |
| `ALLOWED_OUTBOUND_HOSTS` | | Hosts any feature may reach. Empty means no list |
| `ALLOWED_LLM_HOSTS`, `ALLOWED_EMBEDDING_HOSTS`, `ALLOWED_RERANKER_HOSTS`, `ALLOWED_WEB_IMPORT_HOSTS`, `ALLOWED_SEARXNG_HOSTS`, `ALLOWED_MCP_HOSTS` | | The same, for one feature |
| `ALLOW_PRIVATE_NETWORK_ENDPOINTS` | `false` | Allows private addresses everywhere. Prefer the lists above |

## Storage

| Variable | Default | Purpose |
|---|---|---|
| `STORAGE_BACKEND` | `local` | `local` or `s3` |
| `S3_BUCKET`, `S3_ENDPOINT_URL`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | | S3 or a compatible service |
| `QDRANT_DEFAULT_DIMENSIONS` | `768` | Vector size of the default index |

## Tuning

| Variable | Default | Service |
|---|---|---|
| `MODEL_TIMEOUT_SECONDS` | `120` | backend, worker |
| `ARQ_MAX_JOBS`, `ARQ_JOB_TIMEOUT_SECONDS`, `ARQ_MAX_TRIES` | `8`, `600`, `3` | worker |
| `RAG_MAX_VLM_PAGES` | `120` | worker |

Compose does not pass the next ones. Add them to the service in `docker-compose.yml` to use them.

| Variable | Default | Service |
|---|---|---|
| `DB_POOL_SIZE`, `DB_MAX_OVERFLOW` | `15`, `25` | backend, worker |
| `DB_STATEMENT_TIMEOUT_MS` | `30000` | backend, worker |
| `BLOB_GC_GRACE_HOURS` | `24` | worker |

`LENZ_BACKEND_URL` is set by Compose. `LENZ_PREVIEW_STATE_FILE` is used only by the preview.
