"""Find the passage that prints each row of a table, so that a figure opens at its own line."""

from __future__ import annotations

import re
from collections.abc import Sequence

from rag_core.binary_parser import ParsedTable
from rag_core.unified_chunker import ChildChunk

_LAYOUT = re.compile(r"[\s|\\]+")
_NEAR = 3


def passages_of_rows(tables: Sequence[ParsedTable], chunks: Sequence[ChildChunk]) -> list[list[str | None]]:
    """For every table the passage of each row, or None: the text of a long sheet leaves its middle rows out.

    Tables, rows and passages keep the order of the document. So the search goes on where the last row
    was found, and a long sheet needs one pass.
    """
    texts = [_LAYOUT.sub("", chunk.text) for chunk in chunks]

    def find(line: str, places: range) -> int | None:
        return next((i for i in places if line in texts[i]), None)

    passages: list[list[str | None]] = []
    place = 0
    for table in tables:
        cells = ([row.get(h) for h in table.headers] for row in table.rows)
        # An empty line would be found in every passage.
        lines = [_LAYOUT.sub("", "".join(str(c) for c in row if c is not None)) or "\0" for row in cells]
        # The same row may stand in two tables, so the passages after the last table come first.
        start = next(
            (
                found
                for line in lines[:_NEAR]
                for places in (range(place, len(texts)), range(place))
                if (found := find(line, places)) is not None
            ),
            None,
        )
        if start is None:
            passages.append([None] * len(lines))
            continue
        place = start
        rows: list[str | None] = []
        for line in lines:
            found = find(line, range(place, min(place + _NEAR, len(texts))))
            rows.append(None if found is None else chunks[found].chunk_id)
            place = place if found is None else found
        passages.append(rows)
    return passages
