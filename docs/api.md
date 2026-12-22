# API

Every route starts with `/api/v2`. The backend does not publish an OpenAPI page, so this list is the reference. The request bodies are the `ApiModel` classes in each `router.py`.

## Conventions

- Send `Authorization: Bearer <accessToken>`. Only `/system/status` and the bootstrap, register, login, refresh and logout routes work without it.
- Bodies accept `camelCase` and `snake_case`. Unknown fields are refused with `422`.
- Errors have a `detail` field. It is usually text, often in Persian, and is an object or list for some errors.
- `202` means the work continues in the background. Follow it through `/ingestion/jobs/{job_id}/events`.
- Streams use server-sent events.
- Routes in the same row do the same thing.

| Status | Usual meaning |
|---|---|
| `401` | Not signed in, or the token expired |
| `403` | No permission, a folder rule, air-gapped mode, or `STEP_UP_REQUIRED` |
| `404` | It does not exist, or you cannot see it |
| `413` | Too large, or over a quota |
| `415` | The folder does not allow this format |
| `429` | [Rate limit](security.md#request-limits) |
| `503` | A service such as Postgres or Qdrant is not available |

## Accounts

| Method | Path |
|---|---|
| `GET` | `/auth/bootstrap-status` |
| `POST` | `/auth/bootstrap-admin` |
| `POST` | `/auth/register` |
| `POST` | `/auth/login` |
| `POST` | `/auth/refresh` |
| `POST` | `/auth/logout` |
| `POST` | `/auth/logout-all` |
| `GET` | `/auth/me` |
| `PATCH` | `/auth/me` |
| `POST` | `/auth/reauth` |
| `POST` | `/auth/change-password` |

## Workspaces and documents

Deleting a document takes two steps: `trash`, then `purge`. `directories/action` creates, renames, moves and deletes folders and sets their rules.

| Method | Path |
|---|---|
| `GET` | `/workspaces` |
| `POST` | `/workspaces` |
| `PATCH` | `/workspaces/{workspace_id}` |
| `DELETE` | `/workspaces/{workspace_id}` |
| `GET` | `/workspaces/{workspace_id}/documents` |
| `GET` | `/workspaces/{workspace_id}/documents/{document_id}` |
| `PATCH` | `/workspaces/{workspace_id}/documents/{document_id}` |
| `POST` | `/workspaces/{workspace_id}/documents/{document_id}/trash` |
| `POST` | `/workspaces/{workspace_id}/documents/{document_id}/restore` |
| `DELETE` | `/workspaces/{workspace_id}/documents/{document_id}/purge` |
| `POST` | `/workspaces/directories/action` |

## Global library

`promote` copies a workspace document into the library. `staging` decides whether workspaces can see a document.

| Method | Path |
|---|---|
| `GET` | `/global-library` |
| `PATCH` | `/global-library` |
| `PATCH` | `/global-library/documents/{document_id}/staging` |
| `POST` | `/global-library/documents/{document_id}/trash` |
| `POST` | `/global-library/documents/{document_id}/restore` |
| `DELETE` | `/global-library/documents/{document_id}/purge` |
| `POST` | `/global-library/promote` |
| `POST` | `/global-library/trash/empty` |

## Ingestion

See [ingestion](ingestion.md). `upload` takes a multipart form with `file` and `workspaceId`, and optionally `folderId`.

| Method | Path |
|---|---|
| `POST` | `/ingestion/upload` |
| `GET` | `/ingestion/documents/{document_id}/download` |
| `POST` | `/ingestion/text` |
| `GET` | `/ingestion/jobs/{job_id}` |
| `GET` | `/ingestion/jobs/{job_id}/events` |
| `POST` | `/ingestion/documents/{document_id}/reindex` |
| `POST` | `/ingestion/documents/{document_id}/retry-sections` |
| `POST` | `/ingestion/embed-probe` |
| `GET` | `/ingestion/indexes` |
| `POST` | `/ingestion/indexes/activate` |

## Research

See [research](research.md).

| Method | Path |
|---|---|
| `POST` | `/research/query` |
| `POST` | `/research/stream` |
| `GET` | `/research/threads/{workspace_id}` |
| `PUT` | `/research/threads` |
| `DELETE` | `/research/threads/{thread_id}` |

## Atelier

See [tools](tools.md#atelier).

| Method | Path |
|---|---|
| `GET` | `/studio/workspaces/{workspace_id}/artifacts`, `/studio/workspaces/{workspace_id}` |
| `POST` | `/studio/artifacts/generate`, `/studio/generate` |
| `PATCH` | `/studio/artifacts/{artifact_id}`, `/studio/{artifact_id}` |
| `DELETE` | `/studio/artifacts/{artifact_id}`, `/studio/{artifact_id}` |

## Clause review

See [tools](tools.md#clause-review).

| Method | Path |
|---|---|
| `GET` | `/redline/workspaces/{workspace_id}/clauses`, `/redline/workspaces/{workspace_id}` |
| `POST` | `/redline/analyze` |
| `PATCH` | `/redline/clauses/{clause_id}`, `/redline/{clause_id}` |
| `POST` / `GET` | `/redline/workspaces/{workspace_id}/export` |

## Questionnaires

See [tools](tools.md#questionnaires).

| Method | Path |
|---|---|
| `GET` | `/questionnaires/workspaces/{workspace_id}/rows`, `/questionnaires/workspaces/{workspace_id}` |
| `POST` | `/questionnaires/run` |
| `PATCH` | `/questionnaires/rows/{row_id}`, `/questionnaires/{row_id}` |

## File operations

See [tools](tools.md#file-operations).

| Method | Path |
|---|---|
| `POST` | `/transforms/execute`, `/transforms/run` |

## Web import

See [tools](tools.md#web-import).

| Method | Path |
|---|---|
| `POST` | `/web-import/fetch` |
| `POST` | `/web-import/search` |

## Access

See [access control](access-control.md).

| Method | Path |
|---|---|
| `POST` | `/access/resolve-member` |
| `GET` | `/access/grants/resolve-member` |
| `GET` | `/access/incoming`, `/access/grants/incoming` |
| `POST` | `/access/grants/{grant_id}/accept` |
| `POST` | `/access/grants/{grant_id}/decline` |
| `GET` | `/access/grants` |
| `GET` | `/access/workspaces/{workspace_id}/grants` |
| `POST` | `/access/grants` |
| `DELETE` | `/access/workspaces/{workspace_id}/grants/{grant_id}` |
| `PATCH` | `/access/grants/{grant_id}` |
| `DELETE` | `/access/grants/{grant_id}` |
| `GET` | `/access/share-links` |
| `POST` | `/access/share-links` |
| `DELETE` | `/access/share-links/{token_hash}` |
| `POST` | `/access/share-links/redeem` |

## Vault and audit log

See [security](security.md#vault).

| Method | Path |
|---|---|
| `GET` | `/vault/keyring` |
| `PUT` | `/vault/keyring` |
| `PUT` | `/vault/workspaces/{workspace_id}/indexing-policy` |
| `GET` | `/vault/audit-events` |
| `POST` | `/vault/audit-events` |

## Quality checks

See [research](research.md#checking-quality).

| Method | Path |
|---|---|
| `POST` | `/eval/run` |
| `GET` | `/eval/reports` |

## Connections and status

| Method | Path |
|---|---|
| `GET` | `/connections` |
| `POST` | `/connections` |
| `PATCH` | `/connections/{conn_id}` |
| `DELETE` | `/connections/{conn_id}` |
| `POST` | `/connections/test` |
| `POST` | `/connections/probe-embedding` |
| `GET` | `/system/status` |

## Settings

| Method | Path |
|---|---|
| `GET` | `/settings` |
| `PUT` | `/settings` |
| `PUT` | `/settings/models` |
| `GET` | `/settings/egress-hosts` |
| `POST` | `/settings/egress-hosts` |
| `PATCH` | `/settings/egress-hosts/{rule_id}` |
| `DELETE` | `/settings/egress-hosts/{rule_id}` |

## Domains and prompts

See [domains and prompts](domains-and-prompts.md).

| Method | Path |
|---|---|
| `GET` | `/domains/profiles` |
| `POST` | `/domains/profiles` |
| `PATCH` | `/domains/profiles/{profile_id}` |
| `DELETE` | `/domains/profiles/{profile_id}` |
| `GET` | `/domains/prompts` |
| `PUT` | `/domains/prompts/{stage}` |
| `DELETE` | `/domains/prompts/{stage}` |
| `POST` | `/domains/prompts/preview` |

## Job packs

See [tools](tools.md#job-packs).

| Method | Path |
|---|---|
| `GET` | `/job-packs` |
| `POST` | `/job-packs` |
| `POST` | `/job-packs/install` |
| `PATCH` | `/job-packs/{pack_id}` |
| `DELETE` | `/job-packs/{pack_id}` |
| `GET` | `/job-packs/{pack_id}/export` |

## MCP servers

See [tools](tools.md#mcp-servers).

| Method | Path |
|---|---|
| `GET` | `/mcp/servers` |
| `POST` | `/mcp/servers` |
| `PATCH` | `/mcp/servers/{server_id}` |
| `DELETE` | `/mcp/servers/{server_id}` |
| `POST` | `/mcp/servers/{server_id}/sync-tools` |
| `POST` | `/mcp/servers/{server_id}/invoke` |
