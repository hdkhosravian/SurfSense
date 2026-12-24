# Ledger, register and calculations

Two stores tell the system what a number means, and code calculates from them. The **ledger** holds one row for each figure of a table (`extracted_facts`). The **register** holds one row for each document: whose report it is, for which period and on which basis (`document_register`). Both are written while a document is indexed, by code and not by a language model.

Related pages: [ingestion](ingestion.md), [retrieval](retrieval.md), [data model](data-model.md).

## What a ledger row knows

| Field | Example | Read from |
| --- | --- | --- |
| `concept` | `revenue`, or `own:هزینه تبلیغات` for a wording that the system does not know | The row or column name, through [concepts.py](../../backend/ledger/concepts.py) |
| `period_start`, `period_end` | 2023-03-21 to 2024-03-19 | The column, else the table, else the register. A balance has only an end |
| `numeric_value`, `scale_factor`, `print_step` | 1,250 × 1,000,000, printed to one million | The cell and the unit line above the table |
| `currency`, `basis` | `IRR`, `consolidated` | The column, the table, the register |
| `part` | A customer, a branch, a product line | The row name when it is not a figure name |
| `row_role` | `detail`, `subtotal`, `total` | The words of the row and its place |
| `check_state` | `tied`, `confirmed`, `mismatch`, `unchecked` | The checks below |
| `cell` | `C14` | The workbook |

Two wordings count as one figure only when [concepts.py](../../backend/ledger/concepts.py) lists both or a person says so. A period that the document does not state stays empty. A row without a period is found by search, but no calculation uses it.

[periods.py](../../backend/ledger/periods.py) turns the words of a column into dates. "سال مالی منتهی به ۲۹ اسفند ۱۴۰۲" is a year, "۶ ماهه منتهی به ۳۱ شهریور ۱۴۰۳" is six months, and "مهر" is the month of the year that the report covers. A column of an income statement that shows only its last day, such as "1402/12/29", is as long as the report itself when both end on the same day of the year. Otherwise its length is unknown and the period stays empty.

Amounts are decimal numbers, never floating point. New rials (10,000 old rials) are stored as `IRN` and never mixed with `IRR`.

## Checks

1. **Totals.** [tie_out.py](../../backend/ledger/tie_out.py) adds the rows above each printed total. A gap larger than rounding marks the total and its rows `mismatch`.
2. **Accounting equations.** [identities.py](../../backend/ledger/identities.py) checks that assets equal liabilities plus equity, and that revenue minus cost equals gross profit.
3. **Cells that cannot be read.** A cell that looks like an amount and cannot be read is counted in the register with its address. It is never dropped silently.

## Register

[read_header.py](../../backend/document_register/read_header.py) reads the first 4,000 characters of a document that calls itself a financial report. It reads only fixed wordings, and keeps the words that each field came from. Everything else stays empty.

A person can correct each field in the library, tab «شناسنامه». A correction is kept when the document is indexed again, and changes the meaning of the stored figures at once ([rekey.py](../../backend/ledger/rekey.py)). In the same tab the owner can say that one of their own wordings is a known figure.

## Documents from before the ledger

`GET /api/v2/register/missing` counts the owner's documents without a register and `POST` indexes them again. Indexing calls the language model as for a new document. The tab «شناسنامه» shows the same count and a button.

## Calculations

A question about a figure is answered from the ledger, not from passages. A language model never adds, compares or prints a number here.

```mermaid
flowchart LR
    Q[Question] --> R[Typed request]
    R --> L[Every matching ledger row in scope]
    L --> C[One figure per company, part and period]
    C --> E[Exact arithmetic, done twice]
    E --> K[Checks]
    K --> A[Answer written by code]
    K --> S[(calculation_runs)]
```

1. **Read the question.** Fixed rules find the figure, companies, parts, periods and the operation ([read_question.py](../../backend/calculation/read_question.py)). When a wording is unknown, a model may point it to a name that exists in the ledger. It cannot invent a name or a year. "امسال", "سال قبل" and "سه سال گذشته" are counted from today's date, or from the one year that the question names. A comparison of companies, branches or years shows them side by side and never adds them. The first line of the answer says how the question was read. A list can have a condition on the amount, such as "above 2.5 milliard toman" or "between 5 and 10 milliard rial" ([limits.py](../../backend/calculation/limits.py)).
2. **Load the figures.** All documents in scope take part, with no top-k. Above 200,000 figures the system asks for a narrower question instead of cutting the list ([load_facts.py](../../backend/calculation/load_facts.py)).
3. **Choose one figure.** Several documents may state the same figure. The newest document wins, then the audited one. When dates do not settle it, the person must choose ([choose.py](../../backend/ledger/choose.py)).
4. **Calculate.** Totals, averages, differences, growth, ratios, shares, rankings and lists use decimal numbers. A second path adds the printed digits in another number type. If the two differ, there is no answer ([engine.py](../../backend/calculation/engine.py)). Amounts in two currencies are never ranked or compared, and a list or ranking that shows only its first rows says how many more there are.
5. **Check.** The status says how far to trust the result.

| Status | Meaning |
| --- | --- |
| `verified` | Every check passed |
| `computed` | The arithmetic is right, and a named check did not pass |
| `partial` | Some figures are missing, and the answer lists them |
| `needs_choice` | The question or the documents leave more than one meaning |
| `not_found` | No document states the figure |
| `refused` | A correct result is not possible, for example growth from a negative base |

The checks cover the document's own totals, missing figures, consolidated or separate basis, whole periods, repeated rows, and documents or cells in scope that could not be read ([compute.py](../../backend/calculation/compute.py), [coverage.py](../../backend/calculation/coverage.py)).

A question with a condition that a calculation cannot apply, such as "without exemptions", is refused. A question that also asks why is answered from passages, and the calculated figures are given to the model as fixed text.

Each run is kept with its request, result and sources. **محاسبه‌ی دوباره** on the card under the answer repeats it on the current documents and says whether the amounts are still the same.
