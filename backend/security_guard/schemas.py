"""Strict API request schema base supporting both snake_case and camelCase field names."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict

from security_guard.validators import to_camel


class ApiModel(BaseModel):
    """Strict request base forbidding unknown keys while accepting both snake_case and camelCase."""

    model_config = ConfigDict(
        extra="forbid",
        alias_generator=to_camel,
        populate_by_name=True,
    )
