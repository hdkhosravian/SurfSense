# Tools

Each tool is a folder in `backend/`. They all check workspace access first, and wrap document text as untrusted data before sending it to a model.

## Atelier

`backend/studio/` turns documents into one of nine outputs: `mindmap`, `podcast`, `summary`, `quiz`, `slides`, `flashcards`, `webpage`, `infographic` or `document`. Older names such as `mind_map` and `study_guide` still work.

`sourceDocIds` names the documents to use, including the caller's own library. A document that the caller cannot open is refused, and an empty list means every readable document of the workspace. An output uses at most the 40 most recently updated documents; `omittedSources` counts the others. All sources share about 26,000 characters, divided equally. The model reads the text of each document, not its stored one-line summary. A document that is longer than its share gives its start, middle and end ([`source_text.py`](../backend/studio/source_text.py)), so an output about a long document is a sample of it, not a full reading.

The prompt names the output and the register that fits it: a podcast is spoken Persian, a summary is a report. The texts of the reply are cleaned for Persian spelling ([Persian writing rules](domains-and-prompts.md#persian-writing-rules)) and then stored. `artifact_view.py` turns it into the shape that the interface draws, for old rows too. If the model fails or its reply holds nothing to show, the output is built from document excerpts, has `fallbackUsed: true`, and the interface says so. A podcast is a script that the browser can read aloud, not an audio file.

## Clause review

`backend/redline/` compares a contract with typed criteria (`playbookGuidance`), an optional playbook document (`playbookDocId`, first 12,000 characters) and the matching job packs. Each clause has a risk, a suggestion and a decision. The model must copy `originalText` letter for letter, because the suggestion replaces that text; only its own words (the suggestion and the comment) are cleaned for Persian spelling. A long contract goes to the model in up to eight parts of 24,000 characters; `complete: false` means that a part failed or that the text is longer.

An empty list from the model means that it found no risk. If the model does not answer, risk keywords for the domain mark paragraphs for a person to read, always with medium risk and `fallbackUsed: true`.

A review needs write access to the document, because a repeated review replaces the undecided clauses of that document. It keeps the decided ones. If the model fails during a repeated review, the earlier review stays and the request answers 502. The result exports as Markdown.

## Questionnaires

`backend/questionnaires/` answers a list of up to 50 questions from workspace documents through the [research pipeline](research.md). It runs three at a time, and one failed row does not stop the others.

The model must start its answer with a verdict: yes, no, partial or needs review (بله، خیر، بخشی، نیاز به بررسی). Words elsewhere in the answer or in the quote never decide it. Without a verdict, without a model or with an unsupported number, the row needs review.

Asking a question again updates its row. A confirmed row stays as it is, and an earlier answer stays when the model is unavailable; `unansweredCount` counts the questions without a model answer. "Confirm all" skips rows that need review.

## File operations

`POST /transforms/run` creates a new document, then stores and indexes it. The sources never change. Only `pdf-merge` takes several documents, up to 25, in the order given; the other operations refuse more than one.

| Operation | Result |
|---|---|
| `pdf-merge` | One PDF from several |
| `pdf-split` | The pages from `pageStart` to `pageEnd`, both included and counted from 1 |
| `pdf-watermark` | `watermarkText` across each page |
| `pdf-page-numbers` | "صفحه ۱ از ۳" on each page |
| `office-to-pdf` | A PDF of the text and tables, without the original layout |
| `spreadsheet-analysis` | A Markdown document with totals for each column, and the same figures in `sheets` |

The output goes to the folder of its sources, or to the top level when they are in different folders, and the caller needs write access there. A rule that denies one source document does not carry over to the output. PyMuPDF brings its own Persian font. If a page still comes out without Persian letters, the operation is refused.

## Who sees the results

Outputs, clauses, answers and saved conversations store the ids of their source documents. A member with limited access sees one only when they can open every source; Postgres enforces this, see [the data model](data-model.md).

## Web import

`backend/web_import/` reads an article or a YouTube transcript, up to 4 MB, and returns Markdown. The interface then saves it as a document. Pages in Windows-1256 and other declared encodings are decoded. Web search needs a SearxNG server, saved in settings or set in `SEARXNG_BASE_URL`. Both are refused while the workspace is offline.

## Job packs

A job pack adds rules, prompts and questions for a subject. `backend/job_packs/` imports and exports them as a ZIP with a `manifest.json`: up to 10 MB, 25 MB unpacked, 64 files.

A pack's scope is `redline`, `questionnaire`, `research` or `all`, and it can be limited to certain domains. The rules of enabled packs reach the model in every workspace that their owner owns, also when a member asks. A new person starts with six packs; a deleted one does not come back. These packs are not signed. Install only packs you trust, because their text goes into prompts.

## MCP servers

`backend/mcp_hub/` connects to external tools through JSON-RPC over HTTP. Add a server, fetch its tools, allow the ones you want, then run them. Tools run only from the settings screen, when a person starts them. Research and the other features do not use them. A new tool is always closed until its owner allows it, and an external server is refused while the workspace is offline. Calls stop after 15 seconds or 2 MB, do not follow redirects, and are written to the audit log.
