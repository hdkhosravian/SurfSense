# Full review

A search returns the best few passages. It cannot say "these are all of them". A full review reads every document of a scope against one criterion, such as "sets a penalty for delay above 10 percent", and says what it could not read.

Related pages: [ledger, register and calculations](ledger.md), [retrieval](retrieval.md), [backend](backend.md).

## Path of a review

```mermaid
flowchart TD
    A[Criterion and scope] --> B[Estimate: documents and model calls]
    B --> C[One row for each document]
    C --> D[Cut the text into overlapping parts]
    D --> E[Ask the model about one part]
    E --> F{Is the quotation in the document?}
    F -->|no| U[Uncertain]
    F -->|yes| G{Does the number pass, by code?}
    G -->|yes| H[Found]
    G -->|not clear| U
    G -->|no| N[Not found]
    E -->|no reply| X[Not read]
    H --> P[A person decides]
    U --> P
    N --> S[Random sample for a person]
    P --> R[Lowest share that was found]
    S --> R
```

1. **Scope.** The same access rules as research decide which documents are read ([scope.py](../../backend/research/scope.py)). A kind or a date leaves a document out only when its register says that it does not belong. Without a kind or a date it stays in ([ruled_out.py](../../backend/full_review/ruled_out.py)).
2. **Parts.** A part has at most 12,000 characters and overlaps the next by 1,200, so every character is read ([parts.py](../../backend/full_review/parts.py)).
3. **One criterion per call.** The model answers yes, no or unsure and copies the words ([ask_model.py](../../backend/full_review/ask_model.py)).
4. **Checks by code.** A "yes" counts only with a quotation that stands in the document. Code reads percents, amounts and days from the quotation, in digits or in words, and compares them ([verdict.py](../../backend/full_review/verdict.py), [amounts_in_words.py](../../backend/rag_core/amounts_in_words.py)).
5. **Nothing disappears.** A document with one unread part is never "not found". Neither is a document whose long tables are shortened in its text.

| State | Meaning |
| --- | --- |
| `found` | A quotation from the document meets the criterion |
| `uncertain` | A person must look: unclear text, no single number, or a quotation that is not in the document |
| `not_found` | Every part was read and nothing was found |
| `failed` | The model did not answer about a part, or the document is no longer open to the person |
| `unreadable` | The document has no text |

## How much may be missing

After every find has a decision, a person can draw a sample: 59 random documents among those set aside. It is drawn once, because a second draw after a miss would hide the miss.

When the whole sample is decided, [recall_bound.py](../../backend/full_review/recall_bound.py) gives the lowest share of relevant documents that the review found, at 95% confidence. With no miss in 59, at most 5% of the documents set aside are relevant. Unread documents count as possible misses. The share rests on the person's own decisions, so a person who misjudges a document moves it.

## Running and stopping

The review runs in the worker as a task of its own, four model calls at a time ([run.py](../../backend/full_review/run.py)). It stores each document when it is read. After a restart, the worker continues a review that was silent for ten minutes. When five documents in a row get no reply, the review stops with an error and keeps its place. **ادامه‌ی بررسی** reads what is left and what failed.

The worker's database role can read every row, so code checks the access of the person who asked, at the start and again before each document. When that person can no longer edit the workspace, the review stops with an error. A document that was closed to them or moved to the trash becomes `failed`, and its text is not read.

Each run has a token of its own. A run that was stopped while it waited for the model cannot write into the run that a person started after it.

One review reads at most 5,000 documents. The table can be downloaded as CSV for Excel.
