# API reference

The API is served by the FastAPI backend under `/api/v2`. Browsers reach it through the Next.js server, which forwards the same paths to the address in `LENZ_BACKEND_URL`. The built-in OpenAPI pages are disabled. For the request fields of each JSON route, see [api-fields.json](../../lib/api-fields.json).

## Conventions

- Request and response bodies are JSON with camelCase names, except uploads (multipart) and file downloads.
- JSON bodies refuse unknown fields with `422`.
- Every response carries `X-Request-ID`. You can send your own (up to 64 letters, digits, `_`, `-` or `.`).
- Responses under `/api/v2/` carry `Cache-Control: no-store`.
- Cross-origin requests are accepted from `localhost` and `127.0.0.1` on any port, and from the origins in `NEXT_FRONTEND_URL`.

## Authentication

Send `Authorization: Bearer <accessToken>`. Every route needs it except `bootstrap-status`, `bootstrap-admin`, `register`, `login`, `refresh`, `logout` and `system/status`.

| Item | Detail |
|---|---|
| Access token | Signed by the server, 30 minutes by default |
| Refresh token | `lenz_refresh_token` cookie: HttpOnly, SameSite=Lax, path `/api/v2/auth`. It is replaced at each refresh. 30 days by default |
| Token response | `accessToken`, `expiresAt`, `expiresIn`, `user` (`uid`, `email`, `displayName`, `systemRole`, `authTime`) |
| Fresh sign-in | Some routes return `401` with `STEP_UP_REQUIRED` when the sign-in is older than `MAX_AUTH_AGE_SECONDS`. Call `reauth`, then retry |
| Passwords | 8 to 128 characters with a letter and a digit |

With `REQUIRE_API_AUTH=false`, a request without a token acts as a local development administrator. Use that only on a development machine.

Workspace routes check the caller's role. Reading needs access to the workspace or to the shared item. Changing content needs write access. Changing settings, sharing and purging need the owner or an admin.

## Errors

The body is `{"detail": ...}`. For `422`, `detail` is a list of `{type, loc, msg}` and does not repeat your input.

| Status | Meaning |
|---|---|
| 400 | Invalid value, or a blocked address |
| 401 | Missing or expired token, or a fresh sign-in is needed |
| 403 | Not allowed, or offline mode blocks the call |
| 404 | Not found, or hidden from the caller |
| 409 | Conflict with the current state |
| 410 | An invitation or share link has expired or is used up |
| 413 | Body, file or quota too large |
| 422 | The body does not match the route |
| 429 | Rate or attempt limit. Read `Retry-After` for rate limits |
| 502 | A model server failed, or the Next.js server could not reach the backend |
| 503 | A needed service (database, vector store, queue, web search) is unavailable |

## Limits

Rate limits use a sliding window of 60 seconds. They count per user when the token is valid, otherwise per client address. They use Redis, and fall back to memory in one process.

| Requests | Limit per minute |
|---|---|
| `login`, `register`, `bootstrap-admin`, `reauth`, `change-password` | 15 |
| `share-links/redeem` | 15 |
| `ingestion/upload`, `transforms/`, `job-packs/install` | 30 |
| `POST` under `research/`, `studio/`, `redline/`, `questionnaires/`, `mcp/` | 60 |
| All other routes | 180 |
| `system/status`, `auth/bootstrap-status` | No limit |

Also:

- Password attempts per account: 10 in 10 minutes (`login`, `reauth`, `change-password`).
- JSON body: 10 MB. Uploaded file or note text: 50 MB.
- Question: 4000 characters. The last 10 history messages are used.
- The Next.js proxy ends a request that is not a stream after 120 seconds.

## Authentication routes

| Route | Purpose |
|---|---|
| `GET /api/v2/auth/bootstrap-status` | Whether the first account is needed and whether registration is open |
| `POST /api/v2/auth/bootstrap-admin` | Create the first administrator. `409` if any user exists |
| `POST /api/v2/auth/register` | Create an account. `403` when registration is off |
| `POST /api/v2/auth/login` | Sign in |
| `POST /api/v2/auth/refresh` | Get a new access token with the refresh cookie |
| `POST /api/v2/auth/logout` | End the session of the cookie |
| `POST /api/v2/auth/logout-all` | End all sessions of the user |
| `GET /api/v2/auth/me` | The current user |
| `PATCH /api/v2/auth/me` | Change the display name |
| `POST /api/v2/auth/reauth` | Confirm the password to get a fresh sign-in |
| `POST /api/v2/auth/change-password` | Change the password and end other sessions |

## Workspaces and documents

| Route | Purpose |
|---|---|
| `GET /api/v2/workspaces` | List the workspaces the caller can see, with role and folders |
| `POST /api/v2/workspaces` | Create a workspace |
| `PATCH /api/v2/workspaces/{workspace_id}` | Change a workspace. Editors may change only name and description. Replacing folders needs `foldersVersion` |
| `DELETE /api/v2/workspaces/{workspace_id}` | Delete a workspace and its documents. Owner only |
| `GET /api/v2/workspaces/{workspace_id}/documents` | List documents. `include_deleted` adds the trash |
| `GET /api/v2/workspaces/{workspace_id}/documents/{document_id}` | One document with text, sections, passages, tables and facts |
| `PATCH /api/v2/workspaces/{workspace_id}/documents/{document_id}` | Change title, summary or folder, or the text of a note |
| `POST /api/v2/workspaces/{workspace_id}/documents/{document_id}/trash` | Move to the trash |
| `POST /api/v2/workspaces/{workspace_id}/documents/{document_id}/restore` | Restore from the trash |
| `DELETE /api/v2/workspaces/{workspace_id}/documents/{document_id}/purge` | Delete a trashed document for good. Owner or admin |
| `POST /api/v2/workspaces/directories/action` | Folders in a workspace or the global library. `action` is `create`, `update`, `delete` or `validate_upload` |

## Global library

All routes act on the caller's own library.

| Route | Purpose |
|---|---|
| `GET /api/v2/global-library` | Folders, documents, trash and storage quota |
| `PATCH /api/v2/global-library` | Replace the folder list |
| `GET /api/v2/global-library/documents/{document_id}` | One document |
| `PATCH /api/v2/global-library/documents/{document_id}` | Change title, folder or legal hold (`preventDelete`) |
| `POST /api/v2/global-library/documents/{document_id}/trash` | Move to the trash |
| `POST /api/v2/global-library/documents/{document_id}/restore` | Restore. `413` when the quota is full |
| `DELETE /api/v2/global-library/documents/{document_id}/purge` | Delete a trashed document for good |
| `POST /api/v2/global-library/folders/{folder_id}/restore` | Restore a trashed folder |
| `POST /api/v2/global-library/promote` | Copy a workspace document into the library |
| `POST /api/v2/global-library/trash/empty` | Empty the trash. Documents on legal hold stay |

## Ingestion and search indexes

| Route | Purpose |
|---|---|
| `POST /api/v2/ingestion/upload` | Upload a file (multipart). Returns `202` with `jobId` and `documentId` |
| `GET /api/v2/ingestion/documents/{document_id}/download` | Download the original file, or the text as Markdown |
| `POST /api/v2/ingestion/text` | Add a note or web text. Returns `202` |
| `GET /api/v2/ingestion/jobs/{job_id}` | Job state |
| `POST /api/v2/ingestion/documents/{document_id}/reindex` | Process the document again |
| `POST /api/v2/ingestion/documents/{document_id}/retry-sections` | Retry failed sections |
| `GET /api/v2/ingestion/indexes` | List search indexes and the active one |
| `POST /api/v2/ingestion/indexes/activate` | Switch to an index or build a new one. `409` when offline and the model is external |

Upload form fields: `file`, then `workspaceId` or `isGlobal`, and optionally `folderId`, `supersedesDocId`, `airGapped`, `isRedactedForServer`, `ragConfig` (JSON), `domainKey`, `subjectRef`, `customTags`.

Ingestion runs in the background. Poll `GET /api/v2/ingestion/jobs/{job_id}` for `stage`, `progressPct`, `status`, `error`, `failedSectionIds`, `failedVlmPages`, `denseEmbeddingError` and `vectorSyncPending`.

A workspace with the vault on and server indexing off refuses new documents with `403`.

## Document register

| Route | Purpose |
|---|---|
| `GET /api/v2/register/documents/{document_id}` | `register`: company, basis, period, contract fields, the words they came from, and the cells that could not be read. `links`: which document changes which |
| `PATCH /api/v2/register/documents/{document_id}` | Correct fields. Only the fields that are sent change |
| `PATCH /api/v2/register/links/{link_id}` | Confirm or reject a link with `state`. `changesId` names the changed document when the system did not find it |
| `POST /api/v2/register/links` | Add a confirmed link: `documentId`, `changesId`, `kind` (`amends`, `replaces`, `repeals`) and `clause` |
| `GET /api/v2/register/missing` | Count the caller's documents that have no register, or whose legal text no model has read |
| `POST /api/v2/register/missing` | Index those documents again. Returns `202` with `queued` |
| `GET /api/v2/register/concepts` | The figures that the system knows, and the caller's own wordings |
| `PUT /api/v2/register/aliases` | Give a wording a meaning in all of the caller's documents. An empty `concept` removes it |

## Research

| Route | Purpose |
|---|---|
| `POST /api/v2/research/query` | Ask and get the whole answer at once |
| `POST /api/v2/research/stream` | Ask and get stages and the answer as server-sent events |
| `GET /api/v2/research/threads/{workspace_id}` | List saved conversations |
| `PUT /api/v2/research/threads` | Create or change a conversation |
| `DELETE /api/v2/research/threads/{thread_id}` | Delete a conversation |

A question needs `workspaceId` and `query`. Send `threadId` to save the exchange, and `replaceLast` to replace the previous one. A workspace can hold many conversations.

An answer includes `content`, `citations`, `thinkingSummary`, `queryPlan`, `retrievalMode`, `abstained`, `abstentionReason`, `fallbackUsed`, `llmError`, `embeddingError`, `numericAudit`, `numericWarning`, `calculation`, `listedDocumentIds` and `graphPaths`.

`listedDocumentIds` appears when the register answered a question about every contract or law. It holds the whole list, also when the text shows only the first 200.

`calculation` appears when figures were calculated. It holds `runId`, `status`, `result` and `sources`. Amounts in it are strings, because a JSON number loses digits. See [calculations](../architecture/ledger.md#calculations).

| Route | Purpose |
|---|---|
| `GET /api/v2/calculations/{run_id}` | Open a saved calculation: question, request, result, sources |
| `POST /api/v2/calculations/{run_id}/repeat` | Calculate again on the current documents. Returns `same` and the new `result` |

### Stream events

| Event | Data |
|---|---|
| `stage` | `stage` and `label`. Stages: `planned`, `recalling`, `scoring`, `hydrating`, `synthesizing` |
| `result` | The answer, plus `saved` |
| `error` | `error` |
| `done` | Empty. The stream is over |

A refusal for lack of evidence can end the stream before all stages appear.

## Atelier

| Route | Purpose |
|---|---|
| `GET /api/v2/studio/workspaces/{workspace_id}` | List outputs |
| `POST /api/v2/studio/generate` | Make an output. Returns `artifact` and `omittedSources` |
| `PATCH /api/v2/studio/{artifact_id}` | Rename |
| `DELETE /api/v2/studio/{artifact_id}` | Delete |

`kind` is `mindmap`, `podcast`, `summary`, `quiz`, `slides`, `flashcards`, `webpage`, `infographic` or `document`. At most 40 source documents are used. An empty `sourceDocIds` means all documents of the workspace. `instructions` holds up to 500 characters.

## Review

| Route | Purpose |
|---|---|
| `GET /api/v2/redline/workspaces/{workspace_id}` | List clauses. `document_id` filters |
| `POST /api/v2/redline/analyze` | Review a document. Replaces pending clauses and keeps decided ones |
| `PATCH /api/v2/redline/{clause_id}` | Set the decision, proposed text, comments or risk level |
| `GET /api/v2/redline/workspaces/{workspace_id}/export` | Summary as Markdown (`markdown`, `clauseCount`, `domainKey`) |

`analyze` takes `documentId` or `contractDocId`, and optionally `playbookDocId`, `playbookGuidance` and `jobPackIds`. The response says whether the review is `complete` and whether `fallbackUsed`.

## Full review

| Route | Purpose |
|---|---|
| `POST /api/v2/full-reviews/estimate` | Count the documents and model calls of a scope |
| `POST /api/v2/full-reviews` | Start a review. Returns `201` with `review` |
| `GET /api/v2/full-reviews/workspaces/{workspace_id}` | List the newest 50 reviews with their counts |
| `GET /api/v2/full-reviews/{review_id}` | Open a review. `state` filters the items (`sample` for the drawn sample), `offset` pages by 100 |
| `PATCH /api/v2/full-reviews/{review_id}/items/{item_id}` | Decide: `relevant`, `not_relevant` or empty |
| `POST /api/v2/full-reviews/{review_id}/sample` | Draw the random sample, once |
| `POST /api/v2/full-reviews/{review_id}/stop` | Stop a running review |
| `POST /api/v2/full-reviews/{review_id}/resume` | Read what is left and what failed |
| `GET /api/v2/full-reviews/{review_id}/table.csv` | The table for Excel |

A scope holds `workspaceId` and optionally `documentIds`, `folderIds`, `includeGlobalLibrary`, `includeSuperseded`, `kind`, `startsFrom` and `startsTo`. A review also needs `criterion`, and can have `threshold` with `compare` (`>`, `>=`, `<`, `<=`), `value` and `unit` (`percent`, `rial`, `day`). `summary.lowestRecall` stays `null` until every find and the whole sample are decided. See [full review](../architecture/full-review.md).

## Questionnaires

| Route | Purpose |
|---|---|
| `GET /api/v2/questionnaires/workspaces/{workspace_id}` | List rows |
| `POST /api/v2/questionnaires/run` | Answer questions from the documents. Confirmed rows are kept |
| `PATCH /api/v2/questionnaires/{row_id}` | Change the answer, detail or review state |

`questions` is a list of `{category, question}`, at most 50. When empty, the domain's default checklist runs.

## File transforms and web import

| Route | Purpose |
|---|---|
| `POST /api/v2/transforms/run` | Make a new document from 1 to 25 documents. Only merge takes more than one |
| `POST /api/v2/web-import/fetch` | Read a web page or YouTube transcript. It returns the text and saves nothing |
| `POST /api/v2/web-import/search` | Search through SearXNG. `503` when none is configured |

`operation` is `pdf-merge`, `pdf-split`, `pdf-watermark`, `pdf-page-numbers`, `office-to-pdf` or `spreadsheet-analysis`. To save a fetched page, send it to `ingestion/text`. Both web routes return `403` while offline.

## Access and sharing

| Route | Purpose |
|---|---|
| `GET /api/v2/access/grants/incoming` | Invitations and shares for the caller |
| `POST /api/v2/access/grants/{grant_id}/accept` | Accept an invitation |
| `POST /api/v2/access/grants/{grant_id}/decline` | Decline an invitation |
| `GET /api/v2/access/grants` | Grants the caller manages. `workspaceId` filters. Without it, share links are included |
| `POST /api/v2/access/grants` | Invite a registered user to a workspace, folder or document, or block them |
| `PATCH /api/v2/access/grants/{grant_id}` | Change role, effect or expiry. `expiresInHours: 0` removes the expiry |
| `DELETE /api/v2/access/grants/{grant_id}` | Remove a grant |
| `GET /api/v2/access/share-links` | List share links |
| `POST /api/v2/access/share-links` | Create a link. The token is returned only here |
| `DELETE /api/v2/access/share-links/{token_hash}` | Revoke a link, by token hash or ID |
| `POST /api/v2/access/share-links/redeem` | Use a link |

A share link gives `viewer` or `editor`, allows 1 to 100 uses (default 1), lasts 1 to 720 hours (default 72) and may have a password.

## Vault and security log

| Route | Purpose |
|---|---|
| `GET /api/v2/vault/keyring` | The stored wrapped keys and their version |
| `PUT /api/v2/vault/keyring` | Store keys. Replacing them needs a fresh sign-in |
| `PUT /api/v2/vault/workspaces/{workspace_id}/indexing-policy` | Turn server indexing on or off. Owner only, fresh sign-in |
| `GET /api/v2/vault/audit-events` | The caller's log, newest first. `limit` 1 to 200 |
| `POST /api/v2/vault/audit-events` | Add an event from the client. It is stored as `client.<eventType>` |

## Built-in checks

| Route | Purpose |
|---|---|
| `POST /api/v2/eval/run` | Run fixed-example checks of the Persian pipeline |
| `GET /api/v2/eval/reports` | Earlier reports. `limit` 1 to 100 |

## Connections and status

| Route | Purpose |
|---|---|
| `GET /api/v2/connections` | List saved model servers |
| `POST /api/v2/connections` | Save one (`openai-compatible` or `ollama`). No API key is stored |
| `PATCH /api/v2/connections/{conn_id}` | Change one |
| `DELETE /api/v2/connections/{conn_id}` | Delete one |
| `POST /api/v2/connections/test` | Probe a server and list its models. An `apiKey` is used only for this call |
| `POST /api/v2/connections/probe-embedding` | Test an embedding model and report its vector size |
| `GET /api/v2/system/status` | Service status and configuration flags. No sign-in |

The backend also serves `GET /health` (always `ok`) and `GET /ready` (database, vector store and Redis, `503` when not ready). The Next.js proxy does not forward these two.

## Settings

| Route | Purpose |
|---|---|
| `GET /api/v2/settings` | The caller's settings, allowed hosts and the server's host ceiling |
| `PUT /api/v2/settings` | Change model choice, retrieval settings, offline mode, SearXNG address or motion |
| `GET /api/v2/settings/effective-models` | Which model serves each role, and why one is blocked. `workspaceId` optional |
| `GET /api/v2/settings/egress-hosts` | List allowed outbound hosts |
| `POST /api/v2/settings/egress-hosts` | Add a host (`local_llm`, `cloud_llm`, `web_import`, `mcp` or `general`) |
| `PATCH /api/v2/settings/egress-hosts/{rule_id}` | Change or switch a rule |
| `DELETE /api/v2/settings/egress-hosts/{rule_id}` | Delete a rule |

## Domains and prompts

| Route | Purpose |
|---|---|
| `GET /api/v2/domains/profiles` | Built-in and custom domains, and prompt stages |
| `POST /api/v2/domains/profiles` | Create a custom domain |
| `PATCH /api/v2/domains/profiles/{profile_id}` | Change a custom domain |
| `DELETE /api/v2/domains/profiles/{profile_id}` | Delete it. `409` while a workspace uses it |
| `GET /api/v2/domains/prompts` | Resolved prompts for a workspace or domain |
| `PUT /api/v2/domains/prompts/{stage}` | Save a prompt. Workspace prompts need the owner or an admin |
| `DELETE /api/v2/domains/prompts/{stage}` | Reset to the default |
| `POST /api/v2/domains/prompts/preview` | Render a prompt without saving |

## Job packs

| Route | Purpose |
|---|---|
| `GET /api/v2/job-packs` | List packs. The first call adds the built-in ones |
| `POST /api/v2/job-packs` | Create a pack from JSON |
| `POST /api/v2/job-packs/install` | Install a ZIP (multipart). At most 10 MB, 25 MB unpacked, 64 files |
| `PATCH /api/v2/job-packs/{pack_id}` | Change or switch a pack |
| `DELETE /api/v2/job-packs/{pack_id}` | Delete a pack |
| `GET /api/v2/job-packs/{pack_id}/export` | Download as ZIP |

A manifest has `name`, `description`, `version`, `scope` (`redline`, `questionnaire`, `research` or `all`), `domainKey`, `domains`, `rules` (up to 100) and `prompts` (up to 50, each up to 2000 characters).

## MCP

| Route | Purpose |
|---|---|
| `GET /api/v2/mcp/servers` | List servers |
| `POST /api/v2/mcp/servers` | Register a Streamable HTTP server. The authorization header is stored encrypted |
| `PATCH /api/v2/mcp/servers/{server_id}` | Change a server or its allowed tools |
| `DELETE /api/v2/mcp/servers/{server_id}` | Delete a server |
| `POST /api/v2/mcp/servers/{server_id}/sync-tools` | Fetch the tool list |
| `POST /api/v2/mcp/servers/{server_id}/invoke` | Run a tool named in `allowedToolNames`. An empty list allows nothing |

A tool call may take 60 seconds and return 2 MB. Up to 100 tools are listed.
