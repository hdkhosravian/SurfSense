"""Load the one library row of a user, creating it on first use."""

from __future__ import annotations

from typing import Any

from sqlalchemy.dialects.postgresql import insert

from db.schema import GlobalLibraryRow


async def load_global_library(session: Any, owner_id: str, *, lock: bool = False) -> GlobalLibraryRow:
    """Return the library. Pass lock=True before changing its folders, so two devices take turns."""
    lib = await session.get(GlobalLibraryRow, owner_id, with_for_update=lock or None, populate_existing=lock)
    if lib is None:
        # Two first requests can arrive together, so the loser must not fail on the primary key.
        await session.execute(
            insert(GlobalLibraryRow)
            .values(owner_id=owner_id, folders=[], trashed_folders=[], quota_limit_bytes=524_288_000, folders_version=0)
            .on_conflict_do_nothing()
        )
        lib = await session.get(GlobalLibraryRow, owner_id, with_for_update=lock or None)
    return lib
