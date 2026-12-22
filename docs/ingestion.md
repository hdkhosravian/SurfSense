# Ingestion

Ingestion turns a file into passages, sections, tables, facts and graph links that research can search. The code is in `backend/ingestion/` and `backend/rag_core/`.

## Upload

`POST /api/v2/ingestion/upload` accepts files up to 50 MB and returns `202` with a job id. Before it stores anything, it checks:

1. The caller can write to the target folder.
2. The workspace is not a vault with server indexing turned off (`403`).
3. The folder rules allow the file: read-only, uploads off, allowed formats, file size, file count and total size. Subfolders inherit rules unless the parent turns inheritance off.
4. The global library quota has room. The default is 500 MB.

The file goes to the blob store under `tenants/<owner>/blobs/<hash>`, so two owners never share a stored file. The job goes to the worker through Redis. If Redis is not configured, the API process runs the job itself.

Follow progress with `GET /api/v2/ingestion/jobs/{id}/events`.

## Stages

| Stage | Progress | What happens |
|---|---|---|
| `blob_loaded` | 10% | Load the file and the workspace's domain and prompts |
| `parsed` | 25% | Extract text and tables |
| `chunked` | 45% | Join text and tables that cross pages, then split into sections and passages |
| `schema_extracted` | 65% | Extract entities, relations, dates, formulas, definitions and cross-references |
| `embedded` | 80% | Create dense and keyword vectors |
| `pg_committed` | 92% | Write everything to Postgres in one transaction |
| `ready` | 100% | Write to Qdrant |

The stage is a progress marker, not a resume point. To try a failed document again, call `reindex`; to repeat only failed section extraction, call `retry-sections`.

## Parsing

| Format | Notes |
|---|---|
| PDF | Reads two and three column pages in the right order, and removes repeated headers and footers |
| XLSX, XLS, CSV | Finds title rows, merged headers, units and currency |
| DOCX, PPTX, EPUB, HTML | Text and tables |
| Plain text, Markdown | Used as is |

Each PDF page is scored for damage: reversed Persian, broken glyphs, missing text, or heavy use of formulas and images. A page that scores below 0.65, or has reversed text or broken glyphs, is sent as an image to a vision model that returns Markdown. This happens only when a vision model is available; otherwise the page keeps its extracted text. `RAG_MAX_VLM_PAGES` limits the pages per document.

## Splitting

A section holds up to 1,400 tokens by default (`parentMaxTokens`). Passages are smaller pieces inside a section. The splitter does not cut through tables, formulas or clauses. When an embedding model is configured, long text without headings is split where the topic changes.

Each passage also gets a short context line, such as the document title, heading and table scale. The line is stored beside the passage and used for search. The passage text itself is never changed.

## Embeddings

Vectors come from an OpenAI-compatible server or Gemini, in batches of 64, and are cached in Redis for seven days. The default size is 768. If embedding fails, the document is still indexed for keyword search and the job records `denseEmbeddingError`.

Embedding models differ in how similar unrelated texts look. The probe (`POST /api/v2/ingestion/embed-probe`) sends four test texts, measures the real vector size, and works out a *cosine floor* for the model. Research ignores similarity below that floor. Code comments call this rule "ADR 0033".

## Deleting

Moving a document to the bin only flags it, so restoring is immediate. Purging deletes its rows, queues removal from Qdrant, and marks the file as orphaned if nothing else uses it. The worker deletes orphaned files after 24 hours (`BLOB_GC_GRACE_HOURS`).
