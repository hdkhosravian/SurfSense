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

Model settings live on each workspace. The settings screen cannot change them yet, and questions asked on the research screen do not use them; see [known gaps](known-gaps.md#model-settings-do-not-reach-the-backend). The atelier, clause review, questionnaires, uploads and direct API calls do.

Sign in and set them through the API:

```bash
BASE=http://localhost:3000/api/v2
TOKEN=$(curl -s "$BASE/auth/login" -H 'Content-Type: application/json' \
  -d '{"email":"you@example.com","password":"..."}' | jq -r .accessToken)

curl -s -X PATCH "$BASE/workspaces/WORKSPACE_ID" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"ragConfig":{
        "llmBaseUrl":"http://host.docker.internal:11434/v1",
        "llmModelId":"qwen2.5:14b-instruct",
        "embeddingBaseUrl":"http://host.docker.internal:11434/v1",
        "embeddingModelId":"qwen3-embedding:0.6b",
        "embeddingDimensions":768}}'
```

This example uses Ollama on the Docker host, which works while the workspace is air-gapped. On Linux, `host.docker.internal` also needs an `extra_hosts` entry for the `backend` and `worker` services.

For a model server on another machine in your network, use its IP address and add that address to `ALLOWED_LLM_HOSTS` and `ALLOWED_EMBEDDING_HOSTS`.

For Gemini, set `GEMINI_API_KEY`, then send `{"airGapped": false}` to the same workspace route. Document text then leaves your network.

| Workspace key | Meaning |
|---|---|
| `llmBaseUrl`, `llmModelId` | Writes answers. Both are needed for a local server |
| `embeddingBaseUrl`, `embeddingModelId`, `embeddingDimensions` | Creates vectors. Without them, search uses keywords only |
| `embeddingRunnerKind` | `openai_compatible` (default) or `gemini` |
| `vlmBaseUrl`, `vlmModelId` | Reads damaged PDF pages |
| `rerankerBaseUrl`, `rerankerModelId` | Reranks results |
| `enableLlmRerank` | `true` lets the language model rerank when there is no reranker |
| `calibratedCosineFloor`, `topK`, `parentMaxTokens` | Search tuning |

After changing the embedding model, reindex the documents.

| Variable | Default | Purpose |
|---|---|---|
| `OPENAI_COMPATIBLE_BASE_URL` | | Used when a workspace names a model but no address |
| `OPENAI_COMPATIBLE_API_KEY` | | Sent only to that exact address |
| `EMBEDDING_BASE_URL`, `EMBEDDING_API_KEY` | | The same, for embeddings |
| `RERANKER_BASE_URL`, `RERANKER_API_KEY` | | The key is sent only to this address |
| `VLM_BASE_URL` | | Vision model address |
| `GEMINI_API_KEY` | | Turns Gemini on for workspaces that are not air-gapped |
| `GEMINI_DEFAULT_MODEL`, `GEMINI_VLM_MODEL` | `gemini-2.5-flash` | |
| `SEARXNG_BASE_URL` | | Web search server |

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

Compose does not pass these. Add them to the service in `docker-compose.yml` to use them.

| Variable | Default | Service |
|---|---|---|
| `DB_POOL_SIZE`, `DB_MAX_OVERFLOW` | `15`, `25` | backend, worker |
| `DB_STATEMENT_TIMEOUT_MS` | `30000` | backend, worker |
| `ARQ_MAX_JOBS`, `ARQ_JOB_TIMEOUT_SECONDS`, `ARQ_MAX_TRIES` | `8`, `600`, `3` | worker |
| `RAG_MAX_VLM_PAGES` | `120` | worker |
| `BLOB_GC_GRACE_HOURS` | `24` | worker |

`CRAWL_*`, `PLUGINS`, `SCRAPING_*` and most `LENZ_*` names in `.env.example` belong to [inherited code](inherited-code.md). The product uses only `LENZ_BACKEND_URL`, which Compose sets, and `LENZ_PREVIEW_STATE_FILE`.
