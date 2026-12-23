"""Describe each table of a spreadsheet: rows, columns and the key figures of every numeric column."""

from __future__ import annotations

from decimal import Decimal
from typing import Any

from rag_core.binary_parser import ParsedTable
from rag_core.fact_math import is_identifier_column, is_summary_row_label, parse_financial_cell

_SAMPLE_ROWS = 10


def _amount(value: Decimal) -> str:
    text = f"{value:,.2f}"
    return text.rstrip("0").rstrip(".")


def _cell(value: Any) -> str:
    return " ".join(str(value if value is not None else "").split()).replace("|", "\\|")


def _table(headers: list[str], rows: list[list[Any]]) -> list[str]:
    lines = ["| " + " | ".join(_cell(h) for h in headers) + " |", "|" + "---|" * len(headers)]
    return lines + ["| " + " | ".join(_cell(v) for v in row) + " |" for row in rows]


def _column_figures(table: ParsedTable, rows: list[dict[str, Any]], column: str) -> dict[str, Any] | None:
    """Return None for a column that holds text, or numbers that only name something."""
    if is_identifier_column(column):
        return None
    filled = [row.get(column) for row in rows if str(row.get(column) or "").strip()]
    values = [value for cell in filled if (value := parse_financial_cell(cell)[0]) is not None]
    if not values or len(values) * 2 < len(filled):
        return None
    return {
        "column": column,
        "count": len(values),
        "sum": _amount(sum(values, Decimal(0))),
        "average": _amount(sum(values, Decimal(0)) / len(values)),
        "min": _amount(min(values)),
        "max": _amount(max(values)),
    }


def analyze(title: str, tables: tuple[ParsedTable, ...] | list[ParsedTable]) -> tuple[list[dict[str, Any]], str]:
    """Return the figures of each sheet and the same figures as Markdown."""
    sheets: list[dict[str, Any]] = []
    lines = [f"# تحلیل جدول‌های «{title}»", ""]
    for table in tables:
        # A total row would count every amount twice.
        rows = [
            row for row in table.rows if not any(is_summary_row_label(str(row.get(h) or "").strip()) for h in table.headers[:3])
        ]
        figures = [f for h in table.headers if (f := _column_figures(table, rows, h)) is not None]
        name = table.title or table.sheet_name
        sheets.append(
            {"sheetName": name, "headers": table.headers, "rowCount": len(rows), "columns": figures, "sampleRows": rows[:_SAMPLE_ROWS]}
        )
        scale = f" | مقیاس اعداد: {table.scale_label}" if table.scale_label else ""
        lines += [f"## {name}", "", f"تعداد ردیف: {len(rows)} | تعداد ستون: {len(table.headers)}{scale}", ""]
        if figures:
            lines += _table(
                ["ستون", "تعداد عدد", "جمع", "میانگین", "کمینه", "بیشینه"],
                [[f["column"], f["count"], f["sum"], f["average"], f["min"], f["max"]] for f in figures],
            )
        else:
            lines.append("این جدول ستون عددی ندارد.")
        lines.append("")
    return sheets, "\n".join(lines)
