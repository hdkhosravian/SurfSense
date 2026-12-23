# Ingestion

Ingestion turns a file into passages, sections, tables, facts and graph links that research can search. The code is in `backend/ingestion/` and `backend/rag_core/`.

## Upload

`POST /api/v2/ingestion/upload` accepts files up to 50 MB and returns `202` with a job id. Before it stores anything, it checks:

1. The caller can write to the target folder.
2. The workspace is not a vault with server indexing turned off (`403`).
3. The folder rules allow the file: read-only, uploads off, allowed formats, file size, file count and total size. Subfolders inherit rules unless the parent turns inheritance off.
4. The global library quota has room. The default is 500 MB.

The file goes to the blob store under `tenants/<owner>/blobs/<hash>`, so two owners never share a stored file. The job goes to the worker through Redis. The job holds no document text: the worker reads it from Postgres. If Redis is not configured, the API process runs two jobs at a time itself, and also does the worker's periodic work. Such a job ends when the process shuts down, and the sweep of stale jobs marks it as lost so that it can be started again.

Follow progress with `GET /api/v2/ingestion/jobs/{id}`. If a worker is killed, another one takes its jobs over after about 11 minutes.

## Stages

| Stage | Progress | What happens |
|---|---|---|
| `blob_loaded` | 10% | Load the file and the workspace's domain and prompts |
| `parsed` | 25% | Extract text and tables |
| `chunked` | 45% | Join text and tables that cross pages, then split into sections and passages |
| `schema_extracted` | 65% | Extract entities, relations, dates, formulas, definitions and cross-references |
| `embedded` | 80% | Create dense and keyword vectors |
| `pg_committed` | 92% | Write everything to Postgres in one transaction |
| `ready` | 100% | Write to Qdrant, or leave the points in the queue if Qdrant is away (`vectorSyncPending`) |

The stage is a progress marker, not a resume point.

A finished job can still have parts missing. `GET /api/v2/ingestion/jobs/{id}` lists them: `failedSectionIds`, `failedVlmPages`, `denseEmbeddingError` and `vectorSyncPending`.

## Failures and reindexing

`reindex` replaces the stored content only at the `pg_committed` stage. If the job fails before that, the old passages and vectors stay and research still finds them, while the document shows the error.

- A job that runs longer than `ARQ_JOB_TIMEOUT_SECONDS` stops and fails with a message that says so.
- A job whose worker died, or that the queue lost, is marked as failed within a few minutes after that limit.
- When several jobs run for one document, only the newest one writes. The others end at the stage `replaced`.
- If the embedding model and the active index have different vector sizes, the job fails before it calls any model.
- A vault that is closed to the server refuses `reindex` and `retry-sections` with `403`. A job that is already running stops without storing anything. When the vault is opened again, its documents are reindexed.

`retry-sections` starts a job that indexes the document again but asks the model only about the failed sections, so the graph, the passages and the vectors all follow. It answers `409` if no section has failed.

## Parsing

| Format | Notes |
|---|---|
| PDF | Reads two and three column pages in the right order, and removes repeated headers and footers. Persian lines are put in reading order from the position of each letter |
| XLSX, XLS, CSV | Finds title rows, merged and two-line headers, units and currency |
| DOCX, PPTX, EPUB, HTML | Text and tables. Tables stay where they stand in the text |
| Plain text, Markdown | Used as is. Files in UTF-8, UTF-16 and Windows-1256 are read |

RTF is not supported. A PDF with no text at all fails with a message instead of becoming an empty document. A DOCX, XLSX, PPTX or EPUB file that unpacks to more than 512 MB, or holds more than 20,000 entries, is refused.

Some PDF files store Persian letters as font shapes (`ﻣ` instead of `م`). The parser turns those shapes back into letters. This is decoding, not normalising: the spelling of `ي`/`ی` and `ك`/`ک`, the digits and the half-spaces stay as they are in the file.

Each PDF page is scored for damage: reversed Persian, broken glyphs, missing text, or heavy use of formulas and images. A page that scores below 0.65, or has reversed text or broken glyphs, is sent as an image to a vision model that returns Markdown. This happens only when a vision model is available; otherwise the page keeps its extracted text. `RAG_MAX_VLM_PAGES` limits the pages per document. Pages that the vision model could not read are listed in `failedVlmPages`.

## Splitting

A section holds up to 1,400 tokens by default (`parentMaxTokens`). Passages are smaller pieces inside a section. The splitter does not cut through tables, formulas or clauses. A numbered paragraph ("بند") stays with the article ("ماده") above it. When an embedding model is configured, long text without headings is split where the topic changes. Neighbouring passages share a few closing lines (about 12% of a passage); a paragraph longer than twice that share is never repeated, so it is indexed once.

A title or a heading with no text under it is joined to the text that follows, so it never becomes a passage that says nothing. Short sections under their own headings, such as the decisions of a meeting, share one section for context, but each stays a whole passage with its own heading. Only a part of fewer than 10 tokens, such as a heading with a date, is joined to the part before it. A document under 400 tokens with fewer than two headings is one passage.

Each passage also gets a short context line, such as the document title, heading and table scale. The line is stored beside the passage and used for search. The passage text itself is never changed.

## Facts from tables

Each number in a table becomes a fact with a metric, an entity, a period, a unit and a currency. Research calculates from these facts.

- The metric is the column header. Under a year header it is the row name if the first column lists items ("شرح"), and otherwise the title of the table: "گزارش فروش شعب" with the rows "تهران" and "شیراز" gives sales by branch.
- The period comes from the column header, then the row. A column without a year beside year columns gets no period.
- Values are stored at full size: 1,200 in a table "به میلیون ریال" is stored as 1,200,000,000 ریال.
- Totals are marked, so a sum does not count them again. Numbers that identify something, such as an account, card or phone number, are not facts.

## Embeddings

Vectors come from an OpenAI-compatible server or Gemini, in batches of 64, and are cached in Redis for seven days while less than half of its memory is in use. The default size is 768. If embedding fails, the document is still indexed for keyword search and the job records `denseEmbeddingError`.

Embedding models differ in how similar unrelated texts look. The probe (`POST /api/v2/connections/probe-embedding`) sends four test texts, measures the real vector size, and works out a *cosine floor* for the model. Research ignores similarity below that floor. Code comments call this rule "ADR 0033".

### Changing the embedding model

Each person has their own indexes, shared by all their workspaces and their library. In Qdrant, everyone who uses the same model at the same address and size shares three collections, as with the default index; each person sees only their own points, because every search and every change is filtered by owner. A person has one index for each model: choosing the same model again rebuilds that index. `POST /api/v2/ingestion/indexes/activate` with a model, or with the `indexId` of an earlier index, starts a build and answers `202`. The worker embeds every document again from the stored text into new collections. Nothing is parsed again.

Search keeps the old index until the build ends. Then it switches at once, including documents that were uploaded in the meantime. `GET /api/v2/ingestion/indexes` shows `documentsDone`, `documentsTotal` and the error of a failed build. A short failure of the model or Qdrant is tried again; after a longer one the build is marked as failed and the old index stays. A newer build replaces one that is still running.

## Deleting

Moving a document to the bin only flags it, so restoring is immediate. It goes back to its folder, or to the root when that folder is gone. When a new version of a document is binned, the older version answers questions again. A document or folder under legal hold cannot be deleted.

Purging deletes its rows, queues removal from Qdrant, and marks the file as orphaned if nothing else uses it. The worker deletes orphaned files after 24 hours (`BLOB_GC_GRACE_HOURS`). A file that cannot be deleted, or whose storage driver is no longer configured, is kept and tried again.
