# Ledger and document register

Two stores tell the system what a number means. The **ledger** holds one row for each figure of a table (`extracted_facts`). The **register** holds one row for each document: whose report it is, for which period and on which basis (`document_register`). Both are written while a document is indexed, by code and not by a language model.

Related pages: [ingestion](ingestion.md), [data model](data-model.md).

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
