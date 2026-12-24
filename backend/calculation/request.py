"""What a person asked to calculate, in a form that code can check. A model may fill it in; it never does the sum."""

from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import Field, model_validator

from calculation.formulas import BY_KEY
from security_guard.schemas import ApiModel

Operation = Literal["total", "average", "difference", "growth", "ratio", "share", "rank", "list"]


class PeriodRef(ApiModel):
    # None for a balance that was asked for by its day alone.
    start: date | None = None
    end: date


class Limit(ApiModel):
    """A condition on the amount. «بیش از» leaves the amount itself out and «حداقل» does not."""

    compare: Literal[">", ">=", "<", "<="]
    value: Decimal
    # A currency code, "%", or "" when the question names no unit.
    unit: str = Field(default="", max_length=3)


class CalcRequest(ApiModel):
    operation: Operation
    concept: str = Field(default="", max_length=200)
    # The figure below the line of a ratio.
    second_concept: str = Field(default="", max_length=200)
    formula: str = Field(default="", max_length=60)
    # Empty means every company that states the figure.
    entities: list[str] = Field(default_factory=list, max_length=200)
    # Branches, products or customers. Empty means the company as a whole.
    parts: list[str] = Field(default_factory=list, max_length=200)
    periods: list[PeriodRef] = Field(min_length=1, max_length=60)
    basis: Literal["", "consolidated", "separate"] = ""
    group_by: Literal["none", "entity", "part", "period"] = "none"
    highest_first: bool = True
    # How many lines a list or a ranking shows. The answer says how many more there are.
    limit: int = Field(default=100, ge=1, le=500)
    limits: list[Limit] = Field(default_factory=list, max_length=4)

    @model_validator(mode="after")
    def _complete(self) -> CalcRequest:
        if self.formula:
            known = BY_KEY.get(self.formula)
            if known is None:
                raise ValueError("unknown formula")
            self.operation, self.concept, self.second_concept = "ratio", known.above, known.below
        if not self.concept:
            raise ValueError("a calculation needs a figure")
        if self.operation == "ratio" and not self.second_concept:
            raise ValueError("a ratio needs two figures")
        if self.operation in ("difference", "growth") and len(self.periods) != 2:
            raise ValueError("a comparison needs two periods")
        if self.limits and self.operation != "list":
            raise ValueError("only a list can check a condition on the amount")
        if self.operation == "share" and not (self.entities or self.parts):
            raise ValueError("a share needs the part it is about")
        return self
