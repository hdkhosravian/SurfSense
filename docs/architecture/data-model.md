# Data model

PostgreSQL holds all records. The ORM is in [`backend/db/schema.py`](../../backend/db/schema.py) and the migrations are in [`backend/db/migrations/versions/`](../../backend/db/migrations/versions). Vectors live in Qdrant, not in PostgreSQL. File bytes live in the blob store.

Related pages: [backend](backend.md), [ingestion](ingestion.md), [retrieval](retrieval.md), [security](security.md).

## Tables by area

| Area | Table | Holds |
| --- | --- | --- |
| Identity | `users` | Accounts, password hash, system role |
| | `auth_sessions` | Refresh sessions, stored as token hashes |
| | `vault_keyrings` | The browser's wrapped keys, stored unchanged |
| | `security_audit_events` | Hash-chained, append-only audit log |
| Containers | `workspaces` | Name, domain, folder tree (JSONB), search scope, policy |
| | `global_libraries` | One per person: folders, storage limit |
| Files | `storage_blobs` | Ledger of stored files, by content hash |
| Documents | `documents` | Text and metadata, in a workspace or the global library |
| | `document_sections`, `document_chunks` | The parts used for search |
| | `extracted_tables`, `extracted_facts` | Tables, and the ledger: one row for each figure of a table |
| | `document_register` | What a document is: company, basis, period, dates, cells that could not be read. For a contract or law also number, parties and amount |
| | `document_links` | Which document amends, replaces or repeals which, and whether a person confirmed it |
| | `concept_aliases` | A person's own wordings of figures, such as «عواید اصلی» for revenue |
| | `calculation_runs` | Each calculation: question, request, result, sources. Nobody can change one |
| Knowledge graph | `kg_entities`, `kg_edges`, `kg_entity_chunks`, `kg_cross_refs` | Names, relations, mentions, references |
| Work | `research_threads` | Conversations, messages in JSONB |
| | `studio_artifacts` | Generated outputs |
| | `redline_clauses`, `questionnaire_rows` | Review findings and checklist answers |
| | `full_reviews`, `full_review_items` | A criterion checked against every document, with one row and one decision for each |
| | `eval_reports` | Results of the built-in checks |
| Sharing | `access_grants` | Allow and deny rules and invitations |
| | `share_links` | Links, stored by token hash |
| | `compiled_member_gates` | One row per member and workspace, read by security policies |
| Indexing | `embedding_indexes` | Embedding models, their collections and build progress |
| | `ingestion_jobs` | Progress of each indexing run |
| | `vector_sync_outbox` | Changes waiting to reach Qdrant |
| Settings | `user_settings`, `egress_host_rules` | Preferences and allowed hosts |
| | `job_packs`, `mcp_servers`, `user_connections` | Packs, MCP servers, model servers |
| Domains | `domain_profiles`, `prompt_templates` | Domain configuration and prompts |

## Main tables and foreign keys

Only real foreign keys are drawn.

```mermaid
erDiagram
    users ||--o{ auth_sessions : "has"
    users ||--o{ workspaces : "owns"
    users ||--o| global_libraries : "has"
    users ||--o{ documents : "owns"
    users ||--o{ storage_blobs : "owns"
    storage_blobs |o--o{ documents : "stores"
    documents ||--o{ document_sections : "split into"
    documents ||--o{ document_chunks : "split into"
    document_sections |o--o{ document_chunks : "parent of"
    documents ||--o{ extracted_tables : "contains"
    documents ||--o{ extracted_facts : "contains"
    extracted_tables |o--o{ extracted_facts : "source of"
    documents ||--o| document_register : "described by"
    documents ||--o{ document_links : "changes"
    documents ||--o{ ingestion_jobs : "indexed by"
    documents ||--o{ kg_edges : "evidence for"
    kg_entities ||--o{ kg_edges : "source or target"
    kg_entities ||--o{ kg_entity_chunks : "mentioned in"
    documents ||--o{ kg_entity_chunks : "mentions"
    documents ||--o{ kg_cross_refs : "refers from"
    workspaces ||--o{ research_threads : "has"
    workspaces ||--o{ studio_artifacts : "has"
    workspaces ||--o{ redline_clauses : "has"
    documents |o--o{ redline_clauses : "about"
    workspaces ||--o{ questionnaire_rows : "has"
    workspaces |o--o{ access_grants : "shared by"
    workspaces ||--o{ share_links : "shared by"
    workspaces ||--o{ compiled_member_gates : "gated by"
    workspaces |o--o{ prompt_templates : "overrides"
```

Most settings and sharing tables also have a foreign key from `owner_id` to `users`. `documents.container_id` has no foreign key, because it can point to a workspace or a global library.

## Row-level security

Row-level security is enabled and forced on the tables. The application never filters by tenant alone: the database does it.

### Roles and sessions

| Role | Used by | Sees |
| --- | --- | --- |
| Admin (`lenz_admin`) | Migrations only | Owns the tables and functions |
| App (`lenz_app`) | API | Rows the current person owns or was given |
| Worker (`lenz_worker`) | Worker and maintenance | Policies allow it by role name |

[`postgres_init.sh`](../../backend/db/postgres_init.sh) creates the app and worker roles without `BYPASSRLS`. The worker role name (`POSTGRES_WORKER_USER`) is written into the policies when the migrations run.

[`db/rls.py`](../../backend/db/rls.py) gives the only two ways to open the database:

- `tenant_session(factory, uid)` starts a transaction and sets `app.current_uid` for that transaction only.
- `worker_session(factory)` starts a transaction without a user. Its wider access comes from connecting as the worker role.

### Compiled gates

Policies do not evaluate the access rules directly. [`gate_compiler.py`](../../backend/access_control/gate_compiler.py) turns a member's accepted, unexpired grants into one `compiled_member_gates` row: a base role, folder and document roles, allowed and denied ids, and an end time. A deny wins over an allow. Policies on documents and workspace content read this row. The worker rebuilds rows whose end time has passed. Only the owner may write gates and audit events, so `acting_as_owner` switches the identity inside an already authorised transaction.

Saved answers and outputs record `source_doc_ids`. A member sees such a row only when they can open every source, so an answer that quotes the owner's global library stays with the owner.

### SECURITY DEFINER functions

These run with their owner's rights, for the few steps where the caller cannot yet see the row. Public execute rights are revoked.

| Function | Purpose |
| --- | --- |
| `count_registered_users`, `bootstrap_initial_admin`, `register_native_user` | First run and sign-up |
| `lookup_user_for_login`, `lookup_user_by_email` | Find an account before or during sharing |
| `create_auth_session`, `rotate_auth_session`, `revoke_refresh_session` | Refresh sessions; reuse of an old token ends the family |
| `respond_to_access_grant`, `describe_access_grants` | Accept, decline and label invitations |
| `redeem_share_link_atomic` | Check the password and use count of a link |
| `model_settings_for` | Give a member the owner's model settings for a call |
| `folders_of_documents_closed_to_caller` | Stop actions on folders that hold denied documents |
| `mark_blob_orphan_if_unreferenced` | Mark an unused file for deletion |

## Migrations

Alembic runs them with `DATABASE_MIGRATION_URL`. The first revision creates the tables from the current ORM classes, so later revisions use `IF NOT EXISTS` and `IF EXISTS`.

| File | What it does |
| --- | --- |
| `0001_greenfield_schema` | Tables, first security policies, audit trigger, share and file functions |
| `0002_fix_rls_and_indexes` | Separate policies per command, indexes |
| `0003_native_auth_rbac_settings_mcp` | Passwords, refresh sessions, invitations, settings, packs, MCP |
| `0004_security_rls_fk_and_contracts` | Tighter grant and collaborator policies, foreign keys, saved connections |
| `0005_folder_file_rbac_and_share_targets` | Folder and document scope, share link targets |
| `0006_rag_v2_kg_and_tabular_analytics` | Knowledge graph tables, numeric columns |
| `0007_dynamic_domain_profiles_and_prompts` | Domain profiles, prompt templates, domain columns |
| `0008_identity_access` | Roles per folder and document, sharing, vault and session rules |
| `0009_answers` | Source documents of saved answers and their visibility |
| `0010_documents` | Recycle bin origin, delete protection, source URL, folder versions |
| `0011_models_tools` | Index build state, member read of packs and prompts, `model_settings_for` |
| `0012_ingestion_jobs` | Outbox retry time and per-document order |
| `0013_drop_redaction_mode` | Drop an unused workspace column |
| `0014_review_clause_index` | Index on review clauses by document |
| `0015_drop_encrypted_columns` | Drop unused encrypted-content columns |
| `0016_privileged_functions` | Revoke public execute on functions |
| `0017_closed_targets` | Hide the names of denied targets |
| `0018_saved_content_sources` | Apply the source check on saved content to every member |
| `0019_drop_unused_blob_flag` | Drop a column that nothing used |
| `0020_unknown_sources_closed` | Hide saved content with unknown sources from members |
| `0021_ledger` | Ledger columns of facts, document register, own wordings |
| `0022_calculation_runs` | Record of every calculation |
| `0023_contract_register` | Contract fields of the register, links between documents |
| `0024_full_reviews` | Reviews that read every document |
| `0025_review_run_and_table_place` | The run that owns a review, and the words around a table that say whether it is a balance sheet |

Upgrade steps for a running system are in [operations](../guides/operations.md).
