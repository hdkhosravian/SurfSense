# Data model

Postgres 19 is the source of truth. The models are in [`backend/db/schema.py`](../backend/db/schema.py) and the migrations in `backend/db/migrations/versions/`.

## Tables

| Group | Tables |
|---|---|
| Accounts | `users`, `auth_sessions` |
| Workspaces | `workspaces`, `global_libraries` |
| Documents | `documents`, `document_sections`, `document_chunks`, `extracted_tables`, `extracted_facts` |
| Knowledge graph | `kg_entities`, `kg_edges`, `kg_entity_chunks`, `kg_cross_refs` |
| Work | `research_threads`, `studio_artifacts`, `redline_clauses`, `questionnaire_rows`, `eval_reports` |
| Sharing | `access_grants`, `share_links`, `compiled_member_gates` |
| Security | `vault_keyrings`, `security_audit_events` |
| Files and indexing | `storage_blobs`, `embedding_indexes`, `ingestion_jobs`, `vector_sync_outbox` |
| Settings | `user_settings`, `user_connections`, `egress_host_rules`, `job_packs`, `mcp_servers`, `domain_profiles`, `prompt_templates` |

A document belongs to a container: a workspace or the owner's global library (`container_type`, `container_id`). Folders are not a table. They are a JSON list on the workspace or library row, at most 100 folders and 6 levels deep. Each change locks the row and raises `folders_version`, so two people who save at once do not lose folders.

## Roles

| Role | Used by | Notes |
|---|---|---|
| `lenz_admin` | Migrations | Owns the schema |
| `lenz_app` | API | Cannot bypass row-level security |
| `lenz_worker` | Worker | Cannot bypass row-level security. The policies name this role so it can work for every tenant |

`postgres_init.sh` creates the last two, and runs only when the database volume is new.

## Row-level security

Tenant tables use `FORCE ROW LEVEL SECURITY`. A row is visible when `owner_id` matches `app.current_uid`, or when an unexpired row in `compiled_member_gates` lets that user in.

Always open sessions through `tenant_session(session_factory, uid)` in the API, or `worker_session` in the worker. `tenant_session` sets the user with `SET LOCAL` semantics, so the value ends with the transaction and cannot leak through the connection pool.

A few steps must see rows that the user cannot see yet, such as signing in or accepting an invitation. Each one is a `SECURITY DEFINER` function with a narrow job, for example `lookup_user_for_login`, `rotate_auth_session` and `redeem_share_link_atomic`.

Conversations, outputs, clauses and questionnaire rows also have `source_doc_ids`. A restrictive policy hides such a row from a member with limited access unless every document in the list still exists and is open to that member. Questionnaire rows from before migration `0009` have no list, so limited members do not see them.

## Vector index

Qdrant has three tiers, each behind an alias:

| Alias | One point per |
|---|---|
| `lenz_chunks_active` | Passage |
| `lenz_sections_active` | Section |
| `lenz_tables_active` | Table |

The real collection name includes the index id and vector size, such as `lenz_chunks__idx_default_v1__d768`. Changing the embedding model therefore creates new collections beside the old ones. `owner_id` is the tenant key on every point.

## Migrations

| Revision | Adds |
|---|---|
| `0001` | The schema, roles' policies and helper functions |
| `0002` | One policy per command, folder limits, and role upgrade when a link is redeemed |
| `0003` | Native sign-in, settings, allowed hosts, job packs and MCP servers |
| `0004` | A fix for privilege escalation in `access_grants`, foreign keys, and saved connections |
| `0005` | Sharing a single folder or file |
| `0006` | The knowledge graph and table analytics |
| `0007` | Domain profiles and prompt templates |
| `0008` | Sharing rules per folder and document, keyring versions, the audit chain, and fixes to session rotation |
| `0009` | The source documents of saved conversations, reviews and questionnaire rows, and the policy that hides such a row from a member who cannot open every source |
| `0010` | Folder list versions, legal hold, source address, and where a binned document came from |
| `0011` | Progress of an index build, and `model_settings_for`, which gives a member the model settings of the workspace owner |
| `0012` | The search-index queue: retries with growing pauses, in order per document |
| `0013` | Removes the redaction setting of a workspace, which nothing read |
| `0014` | An index on review clauses by document |
| `0015` | Removes the columns meant for browser-encrypted content, which nothing wrote |
| `0016` | Removes an old share-link function that asked for no password, and takes the right to run functions away from `PUBLIC`, for the functions that exist and, through the default of the migration role, for later ones |
| `0017` | Hides the name of a closed folder or document in `describe_access_grants`, and adds `folders_of_documents_closed_to_caller` |

The backend container runs `alembic upgrade head` on start when `RUN_DB_MIGRATIONS=true`. To run it by hand:

```bash
cd backend
DATABASE_MIGRATION_URL=postgresql+asyncpg://... uv run alembic -c db/alembic.ini upgrade head
```

When you add a tenant table, enable and force row-level security in the same migration, and write its policies.
