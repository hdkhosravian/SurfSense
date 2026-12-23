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

A question searches the workspace scope plus the shared files of the global library, when the person who asks owns the workspace. A member's own library [stays out of someone else's workspace](access-control.md#what-a-members-own-library-adds). Folder choices include subfolders. `@document` and `#folder` mentions narrow the scope. Results from Qdrant are read again from Postgres under row-level security, and a passage that Postgres hides is dropped.

### Planning

The planner sorts the question into a type, such as exact lookup, calculation, comparison, amendment check or trend. The type sets the balance between meaning and keywords, and decides whether to search tables, sections or the graph. It also finds Jalali and Gregorian years, and rewrites follow-up questions using the conversation. A model improves the plan when one is available; the rules work without it. The model's rewrite of a follow-up question is used only if it keeps every word of the question: a rewrite that drops one asks something else, and the rule-based rewrite is used in its place. That one adds the earlier question in brackets and no words of its own, so the keyword score counts only what was asked.

### Scoring

- Keyword score: the share of the question that a passage holds, over six fields. Each word of the question weighs as much as it is rare among the candidates, so a missing clause number costs more than a missing common word. A word counts once in full: five uses of one word are not five words. Function words do not count, in written or spoken form: "چیست", "چقدر", "است", "می‌شود", "دارد", "چیه", "اگه". An amount is found however it is written: `1200`, `1,200`, `۱٬۲۰۰`. Headings weigh most (1.45), titles least (0.70).
- Meaning score: cosine similarity above the model's [cosine floor](ingestion.md#embeddings), 0.32 if it was never measured.
- A passage from the requested year scores 15% higher, and one from another year 15% lower.
- Passages from damaged pages and replaced documents score lower.
- A link in the knowledge graph adds to the score of a passage only as far as the passage itself matches the question.
- The best passage of an amendment goes just above the best passage of the document that it changes, when it is about the same subject (at least 60% of that score). The amendment is short, so the old clause would otherwise come first. The link is read from Postgres, so it holds from the moment the amendment is uploaded.
- Without a question vector, the keyword score is the whole score.
- One document can supply at most half of the results.

### Refusing to answer

Research needs at least one passage that supports the question. A passage counts when one of these is true:

- Its meaning score is 0.10 or more. A paraphrase inside a long passage scores this low with a good model, and an unrelated text scores near zero.
- It contains every word of the question.
- Its keyword score is 0.30 or more, about a third of the question, and it shares more than one word with a question of three words or more.

If no passage counts, research returns `abstained: true` with the reason and does not call the answering model. When no embedding model is configured, the reason also says that a question must use the document's own words.

This check stops questions on another subject. A question that is near the documents but has no answer in them, such as a salary that no document states, passes it. The answering model is then told to say that the documents do not hold the answer. A question about a document that was named with `@` is always answered. This check runs before reranking, because reranking can make weak evidence look strong.

### Reranking

A cross-encoder reranks the passages if `rerankerBaseUrl` and `rerankerModelId` are set. Otherwise the language model can order them. The reranker reads each passage with its document title and heading. A reranker scores each passage alone and cannot know which of two texts is in force, so the amendment rule above is applied again after it.

### The answer prompt

[`answer_prompt.py`](../backend/research/answer_prompt.py) builds what the model reads:

1. The system prompt is the workspace's `research_system` and `research_synthesis` text, then the answer rules, then the [Persian writing rules](domains-and-prompts.md#persian-writing-rules). A workspace cannot remove the last two.
2. The answer rules say: text inside XML tags is data; answer only from the evidence; put `[n]` after each statement; say in one sentence when the documents do not hold the answer; follow the amendment when a passage is marked as amended; copy numbers and take calculations only from the calculation block.
3. Each passage is one numbered block with its document, heading, page and, if it was amended, the name of the amending document.
4. The question comes last, after the evidence.

The answer of a model is cleaned with [`polish`](../backend/persian_writing/polish.py) before the number check. [`answer_checks.py`](../backend/research/answer_checks.py) then does two things without a model. It points a citation at the passage that holds the statement when the cited one clearly does not, and adds a citation to a paragraph that was copied from a passage. And it finds an amount that the answer took from a passage about another subject: one that holds none of the question's distinctive words and is not close to the question in meaning. Such an answer gets a warning. If it has no other amount, and the search used vectors, it is withheld and the nearest passages are shown; with keywords alone the answer stays, because words by themselves say too little about what a passage is about. An answer made of document extracts, when no model replied, is left as the documents wrote it.

### Numbers

Sums, averages, medians and growth come from code using exact decimals, not from the model. After the answer is written, every number in it is compared with the evidence and the calculations. Numbers that do not match add a warning. If more than half are unsupported, at least two are wrong, and there was no calculation to rely on, the answer is withheld and the passages are shown instead.

## Conversations

The server saves each question with its answer in the conversation `threadId`, and creates the conversation on the first answer. `saved: false` means that the caller may read but not write in this workspace, so the exchange exists only on screen. `replaceLast: true` answers the last question again in place of the old answer. `PUT /research/threads` changes only the title and the library switch, never the messages.

Every question goes through the same pipeline. There is no agent mode, thinking switch or image input. Dictation uses the browser's own service, which may send sound to the browser's maker, so it is hidden while the workspace is offline.

## Reading the result

| Field | Meaning |
|---|---|
| `content`, `citations` | The answer and its numbered sources. Scores go from 0 to 100. `pageLabel` is empty for files without pages |
| `sourceDocumentIds` | Every document that the answer used, also through calculations. It decides who may see the saved conversation |
| `mathComputations` | The exact calculations |
| `saved` | Whether the conversation was stored |
| `abstained`, `abstentionReason` | Whether the answer was withheld, and why |
| `numericWarning`, `numericAudit` | Result of the number check |
| `retrievalMode` | `hybrid_dense_bm25f_kg`, `hybrid_dense_bm25f`, or `bm25f_lexical_only` when embeddings were unavailable |
| `fallbackUsed`, `llmError` | The model failed, so the answer is a list of passages |
| `promptSource` | Which layer supplied the prompt |

## Prompt injection

Document text and chat history go into the prompt inside marked blocks, with any look-alike tags escaped. The model is told to treat them as data. This lowers the risk of a document giving the model orders, but does not remove it.

## Checking quality

`POST /api/v2/eval/run` runs ten built-in checks of the Persian pipeline, covering spelling variants, damaged pages, planning, refusal, amendments, decimals and number checks. They run on fixed examples without a model or your documents, so the score shows whether the code still works, not how good answers are on your data.

### Measured quality

[`tests/test_retrieval_quality.py`](../backend/tests/test_retrieval_quality.py) indexes twenty Persian documents written for the test: a contract and its amendment, staff rules typed with Arabic letters and no half-space, board minutes, a financial report with tables, a long report without headings, a patient record, a procedure with English terms, and twelve monthly reports that differ only in the month. It asks sixty questions and checks which passage is cited first. [Development](development.md#test) says how to run it.

The numbers of December 2026, with the `bge-m3` embedding model (1,024 numbers) and the `bge-reranker-v2-m3` reranker, both run on the test machine:

| Search | Right passage first | In the first three | Amended clause: amendment first |
|---|---|---|---|
| Keywords only, before the repairs P45 to P50 | 41 of 54 | 45 | 0 of 3 |
| Keywords only | 44 of 54 | 46 | 3 of 3 |
| With embeddings, before the repairs | 49 of 54 | 54 | 0 of 3 |
| With embeddings | 51 of 54 | 54 | 3 of 3 |
| With embeddings and the reranker | 52 of 54 | 53 | 3 of 3 |

What the numbers say:

- Questions in the document's own words, in spoken Persian, about a table cell, about one of twelve similar reports, or about text typed with Arabic letters find their passage first in every mode.
- Keyword search finds 4 or 5 of the 14 paraphrases. The others share no word with their passage, so they need an embedding model; 4 of them are refused with a message that says so.
- With embeddings no question that has an answer is refused.
- Of six questions without an answer, the two on another subject are refused. The four near the documents, such as the salary of a manager whose report is indexed, find related text and go to the answering model.
- A passage of 120, 200 or 340 tokens gives the same result on these documents, so the default stays 340.

The prompts were tried with one small local model (2 billion parameters). It answered in short, full sentences without the phrases that the writing rules forbid, and it marked its sources. It often marked the wrong passage number and it invented an answer to one question that had none, which is the limit of a model of that size. Run the same questions with the model that you deploy before you rely on its answers.

