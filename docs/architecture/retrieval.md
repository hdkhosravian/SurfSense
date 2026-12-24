# Retrieval: from question to checked answer

A question goes through planning, search, a refusal gate, answer writing and checks. The main path is in [orchestrator.py](../../backend/research/orchestrator.py).

```mermaid
sequenceDiagram
    participant U as Browser
    participant R as Research API
    participant Q as Qdrant
    participant P as Postgres
    participant M as Models
    U->>R: question, mentions, recent history
    R->>P: check access, resolve scope
    R->>R: plan the query
    opt question about every contract or law with a date, party or amount
        R->>P: list from the register, answer
    end
    opt question about a figure
        R->>P: calculate from the ledger, answer if that is enough
    end
    R->>M: embed the query
    R->>Q: hybrid search, filtered by owner
    R->>P: load full text under row-level security
    R->>R: rescore and apply refusal gate
    alt not enough evidence
        R-->>U: refusal, no citations
    else evidence found
        R->>M: rerank (optional)
        R->>P: neighbors, parent sections, tables
        R->>M: write the answer
        R->>R: polish, check citations and numbers
        R-->>U: whole answer with citations
    end
    R->>P: save the exchange (writers only)
```

## Requests

- `POST /api/v2/research/query` returns JSON.
- `POST /api/v2/research/stream` sends events: `stage`, `result`, `error`, `done`. The stages are `planned`, `recalling`, `scoring`, `hydrating` and `synthesizing`. The answer arrives whole, not token by token.
- A question is 1 to 4000 characters, with at most 50 mentioned items per kind.
- The browser sends the history. The server accepts the last 10 messages and puts the last 4 in the prompt, 300 characters each.
- A client disconnect cancels the work.

## Planning

A rule-based planner classifies the question by intent and domain ([research](../../backend/research)). A model planner can add up to 3 sub-queries. It runs for follow-ups with references, multi-step or conceptual questions, questions across domains, and long questions. The `fast` profile turns it off.

## Scope and @mentions

- The workspace scope can be all documents, chosen folders or chosen documents, with exclusions.
- `@document` and `#folder` mentions narrow the search. Mentions that the member cannot open are removed. If none remain, the answer is a refusal.
- The global library is searched only in workspaces you own. In a shared workspace, a member's search never includes a library.
- A workspace can also turn the library off.

## Hybrid search

| Source | What is searched |
|---|---|
| Chunks | Content vector, context vector and keyword vector, fused by reciprocal rank (RRF). Up to 60. |
| Sub-queries | Up to 24 chunks each. |
| Sections and tables | Up to 10 each, when the plan asks. |
| Knowledge graph | Up to 8 extra chunks through entity links and cross-references. |
| Postgres fallback | Word matching, used when Qdrant is unavailable or returns nothing. |

Full text is loaded from Postgres. A chunk that row-level security hides is dropped. If the query cannot be embedded, search uses keywords only and says so.

## Rescoring

[hybrid_scorer.py](../../backend/rag_core/hybrid_scorer.py) combines the meaning score and the keyword score. The weight depends on the intent. It then adjusts:

| Signal | Effect |
|---|---|
| Jalali year matches or differs | x1.15 or x0.85 |
| Poor page quality | x0.88 |
| Superseded document | x0.85 |
| Section match, graph link | small bonus |

The default answer uses 8 passages (`topK`). One document can fill at most half of them.

## Refusal gate

Before writing, at least one passage must show one of these:

- meaning similarity of 0.10 or more,
- all query words,
- a keyword score of 0.30 or more, from more than a single word.

Otherwise the answer is a refusal. The gate is skipped when you mention documents and they return passages.

## Reranking

An external rerank service (`rerankerBaseUrl` and model, 20 second timeout) is blended 65/35 with the earlier score. A model listwise rerank is optional (`enableLlmRerank`, off). If reranking fails, the hybrid order stays and the answer says so.

## Amendments and hydration

- An amending document is placed above the text it amends, when its score is close enough.
- Superseded versions are searched only for amendment questions. Answers warn about newer versions.
- One extra hop can fetch missing cross-references or missing domains.
- Context is added: one neighbor chunk on each side, up to 3 parent sections, up to 10 glossary terms, up to 6 section summaries and matching tables.

## Lists of contracts and laws

A question about all contracts or laws with a date, a party or an amount goes to the [register](ledger.md#contracts-laws-and-versions) first. The register of every document in scope is read, so nothing depends on the ranking of passages. When the condition stands only in the text, the answer points to the [full review](full-review.md).

## Calculations

A question about a figure goes to the [ledger](ledger.md#calculations) before the search. When it asks for a number only, code writes the whole answer and no model runs. When it also asks for reasons, the calculated figures go into the prompt as fixed text. When the ledger does not hold the figure, passages answer the question, and the answer says that nothing was calculated.

## Prompt and model

- Fixed answer rules and writing rules follow the workspace's own system prompt, so the workspace cannot replace them ([answer_prompt.py](../../backend/research/answer_prompt.py)).
- Evidence is numbered and wrapped as untrusted text. The model is told to treat it as data.
- Temperature is 0.1, with at most 2048 output tokens. An answer that reaches this limit ends with a warning that it is incomplete.
- If the model fails, the answer lists the top 4 excerpts instead.

## Checks on the answer

1. **Persian polish.** Arabic letter forms, digits, half-spaces and punctuation. Code, math and links are skipped. Stored documents are never changed ([polish.py](../../backend/persian_writing/polish.py)).
2. **Citations.** Marks that point to no evidence are removed. A mark can move to a passage that clearly supports the sentence better.
3. **Numbers.** Each number must stand in a passage that its own sentence or paragraph cites, in the user's question, or in a calculation. A passage counts with the parent section and tables that the model saw beside it, and with the amounts that the ledger holds for its document, where the header of a column has given each number its scale. Changes of a clause that code wrote from the register also count. Definitions, section overviews and relations do not, because a model wrote them, and the prompt tells the model not to take numbers from them. "12 million" matches 12,000,000. A sum, difference or percentage that the model worked out itself does not count ([number_check.py](../../backend/research/number_check.py)).
4. **Failure.** A sentence with an unsupported number is removed, and a warning names the number. When no cited sentence remains and no calculation exists, the answer is withheld and excerpts are shown.
5. **Subject.** A number that belongs to a different subject adds a warning, or in some cases withholds the answer.

These checks reduce errors. They do not prove that an answer is correct. Check important figures in the cited passage.

## Saving conversations

The exchange is saved when the request names a conversation and you can write to the whole workspace. Viewers' exchanges are not saved, and members limited to folders or documents cannot save either.

Conversations belong to the workspace owner. Each one records the documents in its evidence and mentions. See [security](security.md#what-owners-and-members-see) for who can read them.

## Model settings

Settings merge from weakest to strongest: model slot, the user's saved settings, workspace settings, request settings, then the active index. A request can name other model addresses. They still pass the [outbound address rules](security.md#outbound-addresses-and-offline-mode).

See also [ingestion](ingestion.md) and [configuration](../reference/configuration.md).
