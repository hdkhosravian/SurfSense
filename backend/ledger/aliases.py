"""The wordings that an owner gave a meaning."""

from __future__ import annotations

from typing import Any

from sqlalchemy import select

from db.schema import ConceptAliasRow


async def load_aliases(session: Any, owner_id: str) -> dict[str, str]:
    rows = await session.execute(
        select(ConceptAliasRow.name, ConceptAliasRow.concept).where(ConceptAliasRow.owner_id == owner_id)
    )
    return {name: concept for name, concept in rows}
