"""One figure of a document with everything that says which figure it is."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Literal

# tied: the total of its own table confirms it. confirmed: an accounting equation or a person does.
CheckState = Literal["unchecked", "tied", "mismatch", "confirmed"]


@dataclass(frozen=True, slots=True)
class LedgerFact:
    id: str
    document_id: str
    concept: str
    # The company that the figure belongs to; empty when the document does not say.
    entity: str
    # None for a balance on one day.
    start: date | None
    end: date
    # The full amount: `printed` times `scale`.
    value: Decimal
    printed: Decimal
    scale: Decimal
    # The smallest step that the document prints: 1,000,000 for a table in million rials.
    step: Decimal
    unit: str = ""
    currency: str = ""
    # "consolidated", "separate" or empty when the document does not say.
    basis: str = ""
    # A branch, product, customer or project; empty for the company as a whole.
    part: str = ""
    issued_on: date | None = None
    audited: bool = False
    check: CheckState = "unchecked"
    table_id: str = ""
    # The heading of its column.
    column: str = ""
    # The other rows of the same table that this figure adds up.
    joined: tuple[str, ...] = ()

    @property
    def identity(self) -> tuple:
        return (self.entity, self.part, self.concept, self.start, self.end, self.basis, self.currency, self.unit)

    @property
    def sure(self) -> bool:
        return self.check in ("tied", "confirmed")
