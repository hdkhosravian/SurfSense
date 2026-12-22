# Tools

Each tool is a folder in `backend/`. They all check workspace access first, and wrap document text as untrusted data before sending it to a model.

## Atelier

`backend/studio/` turns documents into one of nine outputs: `mindmap`, `podcast`, `summary`, `quiz`, `slides`, `flashcards`, `webpage`, `infographic` or `document`. Older names such as `mind_map` and `study_guide` still work.

The model gets up to 2,200 characters from each document, so an output reflects the start or summary of long files. A podcast is a script, not audio. If the model fails, the output is built from document excerpts and marked as a fallback.

## Clause review

`backend/redline/` compares a contract with a playbook document and returns up to 20 clauses, each with a risk, a suggestion and a decision. It reads the first 24,000 characters. Matching job packs add rules. If the model fails, risk keywords for the domain are used instead. The result exports as Markdown.

## Questionnaires

`backend/questionnaires/` answers a list of questions from workspace documents through the [research pipeline](research.md). It runs three at a time, and one failed row does not stop the others. Answers are yes, no, partial or needs review (بله، خیر، بخشی، نیاز به بررسی).

## File operations

`backend/transforms/` creates a new document from up to 25 existing ones, then stores and indexes it:

| Operation | Result |
|---|---|
| `pdf-merge`, `pdf-split` | Joined or divided PDF |
| `pdf-watermark`, `pdf-page-numbers` | Stamped PDF |
| `office-to-pdf` | PDF from an Office file |
| `spreadsheet-analysis` | Summary of a spreadsheet |

## Web import

`backend/web_import/` reads an article or a YouTube transcript, up to 4 MB, and returns Markdown. The interface then saves it as a document. Web search needs a SearxNG server in `SEARXNG_BASE_URL`. Both are refused when the request is air-gapped.

## Job packs

A job pack adds rules, prompts and questions for a subject. `backend/job_packs/` imports and exports them as a ZIP with a `manifest.json`: up to 10 MB, 25 MB unpacked, 64 files.

A pack's scope is `redline`, `questionnaire`, `research` or `all`, and it can be limited to certain domains. These packs are not signed. Install only packs you trust, because their text goes into prompts.

The signed packs under `lenz_local/` are a different, [inherited](inherited-code.md) format.

## MCP servers

`backend/mcp_hub/` connects to external tools through JSON-RPC over HTTP. Add a server, sync its tools, choose which are allowed, then call them. Calls stop after 15 seconds or 2 MB, do not follow redirects, and are written to the audit log. Research does not call MCP tools by itself.
