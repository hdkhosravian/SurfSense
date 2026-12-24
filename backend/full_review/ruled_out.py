"""Leave a document out of a review only when its register says that it does not belong."""

from __future__ import annotations

from datetime import date


def ruled_out(
    kind: str, starts: date | None, *, wanted: str = "", first: date | None = None, last: date | None = None
) -> bool:
    """A document without a kind or a date stays in: nobody knows that it does not belong."""
    if kind == "amendment" and wanted in {"", "contract"}:
        # It may change a contract of the review, whatever its own date is.
        return False
    if wanted and kind and kind != wanted:
        return True
    return starts is not None and ((first is not None and starts < first) or (last is not None and starts > last))
