# Ingestion: from upload to searchable

Ingestion turns a file or pasted text into rows in Postgres and points in Qdrant. Postgres holds the authoritative text. Qdrant holds the search vectors.

Code: [ingestion](../../backend/ingestion), [rag_core](../../backend/rag_core), [qdrant_store](../../backend/qdrant_store), [blob_store](../../backend/blob_store), [worker](../../backend/worker).

## Upload

`POST /api/v2/ingestion/upload` takes a file. `POST /api/v2/ingestion/text` takes pasted text. Both answer `202` with a job ([router.py](../../backend/ingestion/router.py)).

Before a job exists, the server:

1. Checks write access to the workspace and folder. A vault workspace also needs the server indexing opt-in.
2. Resolves the model settings. A member's upload uses the workspace owner's settings, and the document belongs to the owner.
3. Applies folder rules and library quota ([policy.py](../../backend/workspaces/policy.py)).
4. Stores the original in the blob store.
5. Writes the document row (`queued`) and the job row.

The job goes to the Redis queue. The queue message does not carry the text. Without Redis, the API process runs the job itself, two at a time. If the queue refuses the job, the job is recorded as failed and the request answers `503`.

An upload can name an older document that it replaces (`supersedes_doc_id`). The older version then stops being used in answers.

## Blob store

- Keys are `tenants/<owner>/blobs/ab/cd/<sha256>`. Identical files of one owner are stored once.
- `STORAGE_BACKEND` is `local` (default, under `/data/blobs`) or `s3`.
- The local driver writes to a staging file, syncs it, then renames it.
- A sweep runs every hour. It removes unreferenced blobs after 24 hours and abandoned staging files after 2 hours.

## Stages

```mermaid
flowchart TD
    U["Upload or pasted text"] --> C["Checks: access, folder rules, quota"]
    C --> B["1. blob_loaded (10%)"]
    B --> P["2. parsed (25%)"]
    P --> K["3. chunked (45%)"]
    K --> S["4. schema_extracted (65%)"]
    S --> E["5. embedded (80%)"]
    E --> G["6. pg_committed (92%)"]
    G --> R["7. ready (100%)"]
    E -. "embedding fails: keyword only" .-> G
    G -. "Qdrant write fails" .-> O["vector_sync_outbox"]
    O -. "retried" .-> Q["Qdrant"]
    R --> Q
```

The percentages are progress markers, not restart points. A job that runs again starts from the beginning. Stage 6 removes the earlier rows first, so this is safe ([pipeline.py](../../backend/ingestion/pipeline.py)).

## Parsing by file type

| Type | How it is read |
|---|---|
| PDF | PyMuPDF layout and table detection. Damaged pages can go to a vision model. |
| XLSX, XLS, CSV | Each table of a sheet on its own, with the lines above it, the printed digits and the cell addresses. Hidden sheets are marked. Cells are cleaned against formula injection. |
| DOCX, PPTX, EPUB, HTML | Text and structure extraction. |
| TXT, MD, JSON, YAML, XML, LOG, TSV | Plain text. |
| DOC, PPT, RTF, archives, executables, audio, video, other binary files | Rejected. Image files fall here. |

The vision model reads pages with a low quality score, broken right-to-left text or broken glyphs. Pages render at 200 dpi, worst first, at most `RAG_MAX_VLM_PAGES` (120), four at a time. A file that yields no text fails.

The parser detects units, scales and currencies, such as thousand or million in Persian and IRR, IRT, USD, EUR or AED ([binary_parser.py](../../backend/rag_core/binary_parser.py)).

## Chunking and enrichment

- Text splits into parent sections (about 1400 tokens) and child chunks (target 340 tokens).
- When embeddings are configured, chunk boundaries can follow changes in meaning.
- A model extracts a summary and structure per section, four sections at a time. A heuristic is the fallback. Failed sections are marked and can be retried (`POST .../documents/{id}/retry-sections`).
- Every chunk gets context built from its folder and headings. A model-written context sentence is optional (`enableContextualLlm`, off by default, first 40 chunks).
- Jalali year markers are recorded for later scoring.
- Stored chunk text is never changed by enrichment.

## Embeddings

Four texts are embedded, in batches of 64: chunk content, chunk context, section summary and table card. Vectors are cached in Redis for 7 days.

The keyword (sparse) vector covers six fields. Headings weigh more than body text, and titles less. It also uses character 4-grams, which helps with Persian word forms.

If the embedding model fails, the job still finishes. The document is marked `lexical_only` and is found by keywords only.

## Storage

Stage 6 is one Postgres transaction. It writes the raw text, sections, chunks, tables, the [ledger](ledger.md) and the document register, the knowledge graph and the outbox rows. It stops if a newer job for the document exists, or if the vault closed while the job ran.

## Qdrant collections

- Three collections per embedding model: chunks, sections and tables.
- Users with the same model, address and dimensions share collections. Every search filters by owner.
- Names look like `lenz_chunks__idx_<key>__d768`.
- Vectors use cosine distance with INT8 quantization. Point ids are derived from owner, container and entity, so a rewrite replaces points.

## Changing the embedding model

`POST /api/v2/ingestion/indexes/activate` starts a background build ([index_build.py](../../backend/ingestion/index_build.py)).

- The build re-embeds the text in Postgres. It does not parse files again.
- Search keeps using the old index until the switch.
- The switch waits until no job or pending vector write remains.
- A newer request replaces a running build.
- A build with no heartbeat for 10 minutes is resumed by another process.
- An external model is refused while the owner has offline workspaces that contain documents.

## Failure and retry

| Situation | What happens |
|---|---|
| A job fails | The reason is recorded. Earlier content stays searchable. The job is not retried by itself. |
| The user retries | `POST .../documents/{id}/reindex` keeps the old rows until the new job replaces them. |
| The worker stops mid-job | A cancelled job is retried, up to `ARQ_MAX_TRIES` (3). |
| A job is held by no process | A sweep marks it failed after the job timeout. |
| A Qdrant write fails | The outbox retries it every 30 seconds with backoff up to 1 hour. |

## Limits

| Limit | Value |
|---|---|
| Upload size | 50 MiB (a folder rule can lower it) |
| Job timeout | `ARQ_JOB_TIMEOUT_SECONDS`, 600 |
| Concurrent jobs per worker | `ARQ_MAX_JOBS`, 8 |
| PDFs parsed at once per process | 1 |
| Office file unpacked size | 512 MiB, 20,000 entries |
| Rows per table turned into numeric facts | 50,000 |
| Global library quota (default) | 500 MiB |
| Folder depth, folders per workspace | 6, 100 |

A PDF that never finishes parsing blocks later PDFs until the worker restarts ([parse_in_thread.py](../../backend/ingestion/parse_in_thread.py)).

Next: [retrieval](retrieval.md) and [data model](data-model.md).
