# Research

`POST /api/v2/research/query` returns one JSON answer. `POST /api/v2/research/stream` runs the same pipeline and streams `stage`, `result`, `error` and `done` events. The code is [`backend/research/orchestrator.py`](../backend/research/orchestrator.py).

## Pipeline

| Stage event | What happens |
|---|---|
| `planned` | Load the workspace's rules, domain, prompts and job packs. Work out which documents the caller may search. Classify the question |
| `recalling` | Search passages, sections and tables in Qdrant, then follow the knowledge graph in Postgres |
| `scoring` | Score up to 60 passages and decide whether the evidence is strong enough |
| `hydrating` | Add neighbouring passages, parent sections, definitions, matching tables and exact calculations |
| `synthesizing` | Ask the model for an answer, then check its numbers |

### Scope

A question searches the workspace scope plus shared global library files. Folder choices include subfolders. `@document` and `#folder` mentions narrow the scope. Results from Qdrant are read again from Postgres under row-level security, and a passage that Postgres hides is dropped.

### Planning

The planner sorts the question into a type, such as exact lookup, calculation, comparison, amendment check or trend. The type sets the balance between meaning and keywords, and decides whether to search tables, sections or the graph. It also finds Jalali and Gregorian years, and rewrites follow-up questions using the conversation. A model improves the plan when one is available; the rules work without it.

### Scoring

- Keyword score: BM25F over six fields. Headings weigh most (1.45), titles least (0.70).
- Meaning score: cosine similarity above the model's [cosine floor](ingestion.md#embeddings), 0.32 if it was never measured.
- A passage from the requested year scores 15% higher, and one from another year 15% lower.
- Passages from damaged pages and replaced documents score lower.
- One document can supply at most half of the results.

### Refusing to answer

If the best passage scores below 0.24, and neither its keyword nor its meaning score reaches 0.18, research returns `abstained: true` with the reason and does not call the answering model. This check runs before reranking, because reranking can make weak evidence look strong.

### Reranking

A cross-encoder reranks the passages if `rerankerBaseUrl` and `rerankerModelId` are set. Otherwise the language model can order them.

### Numbers

Sums, averages, medians and growth come from code using exact decimals, not from the model. After the answer is written, every number in it is compared with the evidence and the calculations. Numbers that do not match add a warning. If more than half are unsupported, at least two are wrong, and there was no calculation to rely on, the answer is withheld and the passages are shown instead.

## Reading the result

| Field | Meaning |
|---|---|
| `content`, `citations` | The answer and its numbered sources |
| `abstained`, `abstentionReason` | Whether the answer was withheld, and why |
| `numericWarning`, `numericAudit` | Result of the number check |
| `retrievalMode` | `hybrid_dense_bm25f_kg`, `hybrid_dense_bm25f`, or `bm25f_lexical_only` when embeddings were unavailable |
| `fallbackUsed`, `llmError` | The model failed, so the answer is a list of passages |
| `promptSource` | Which layer supplied the prompt |

## Prompt injection

Document text and chat history go into the prompt inside marked blocks, with any look-alike tags escaped. The model is told to treat them as data. This lowers the risk of a document giving the model orders, but does not remove it.

## Checking quality

`POST /api/v2/eval/run` runs ten built-in checks of the Persian pipeline, covering spelling variants, damaged pages, planning, refusal, amendments, decimals and number checks. They run on fixed examples without a model or your documents, so the score shows whether the code still works, not how good answers are on your data.
