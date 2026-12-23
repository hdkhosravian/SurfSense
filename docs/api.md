# API

Every route starts with `/api/v2`. The backend does not publish an OpenAPI page, so this list is the reference. The request bodies are the `ApiModel` classes in each `router.py`.

## Conventions

- Send `Authorization: Bearer <accessToken>`. Only `/system/status` and the bootstrap, register, login, refresh and logout routes work without it.
- Bodies accept `camelCase` and `snake_case`. Unknown fields are refused with `422`.
- Errors have a `detail` field. It is usually text, often in Persian, and is an object or list for some errors.
- `202` means the work continues in the background. Read `/ingestion/jobs/{job_id}` until its status is `ready` or `failed`.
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

A list of documents carries headers: `status`, `chunkCount` and the other counts, but no text. Read one document for its `rawText`, sections, passages and tables. Add `?include_deleted=true` to list the recycle bin too.

`PATCH` on a note accepts a new `rawText`, starts indexing it and returns `jobId`. It refuses an empty text, and refuses new text for a document that has a stored file. Deleting takes two steps: `trash`, then `purge`, which only the owner or an admin may do.

`PATCH` on a workspace accepts `name` and `description` from an editor. The other fields need the owner, or an admin whose grant covers the whole workspace. `directories/action` creates, renames, moves and deletes folders and sets their rules. To replace the whole list instead, send `folders` with the `foldersVersion` that you read. If someone else saved in between, the answer is `409`.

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

`promote` copies a workspace document into the library and starts indexing the copy; it returns `jobId`. Workspaces see a document only when its folder shares its content, so a "draft only" folder hides it. `trash/empty` keeps documents under legal hold and returns their number as `heldCount`. Every route that changes the library returns it as `globalLibrary`.

| Method | Path |
|---|---|
| `GET` | `/global-library` |
| `PATCH` | `/global-library` |
| `GET` | `/global-library/documents/{document_id}` |
| `PATCH` | `/global-library/documents/{document_id}` |
| `POST` | `/global-library/documents/{document_id}/trash` |
| `POST` | `/global-library/documents/{document_id}/restore` |
| `DELETE` | `/global-library/documents/{document_id}/purge` |
| `POST` | `/global-library/folders/{folder_id}/restore` |
| `POST` | `/global-library/promote` |
| `POST` | `/global-library/trash/empty` |

## Ingestion

See [ingestion](ingestion.md). `upload` takes a multipart form with `file` and `workspaceId`, and optionally `folderId` and `supersedesDocId`. To upload to the global library, send `isGlobal=true` instead of `workspaceId`. `text` stores a note or a web page and accepts `sourceUrl`. Both answer `202` with `jobId`; the document is ready when its `status` says so.

| Method | Path |
|---|---|
| `POST` | `/ingestion/upload` |
| `GET` | `/ingestion/documents/{document_id}/download` |
| `POST` | `/ingestion/text` |
| `GET` | `/ingestion/jobs/{job_id}` |
| `POST` | `/ingestion/documents/{document_id}/reindex` |
| `POST` | `/ingestion/documents/{document_id}/retry-sections` |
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
| `GET` | `/studio/workspaces/{workspace_id}` |
| `POST` | `/studio/generate` |
| `PATCH` | `/studio/{artifact_id}` |
| `DELETE` | `/studio/{artifact_id}` |

## Clause review

See [tools](tools.md#clause-review).

| Method | Path |
|---|---|
| `GET` | `/redline/workspaces/{workspace_id}` |
| `POST` | `/redline/analyze` |
| `PATCH` | `/redline/{clause_id}` |
| `GET` | `/redline/workspaces/{workspace_id}/export` |

## Questionnaires

See [tools](tools.md#questionnaires).

| Method | Path |
|---|---|
| `GET` | `/questionnaires/workspaces/{workspace_id}` |
| `POST` | `/questionnaires/run` |
| `PATCH` | `/questionnaires/{row_id}` |

## File operations

See [tools](tools.md#file-operations).

| Method | Path |
|---|---|
| `POST` | `/transforms/run` |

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
| `GET` | `/access/grants/incoming` |
| `POST` | `/access/grants/{grant_id}/accept` |
| `POST` | `/access/grants/{grant_id}/decline` |
| `GET` | `/access/grants` |
| `POST` | `/access/grants` |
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

`effective-models?workspaceId=` names the model that serves each feature, or the reason why none does. See [configuration](configuration.md#models).

| Method | Path |
|---|---|
| `GET` | `/settings` |
| `PUT` | `/settings` |
| `GET` | `/settings/effective-models` |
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
