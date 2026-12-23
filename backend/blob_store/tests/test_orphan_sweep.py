from __future__ import annotations

import pytest

from blob_store.gc import sweep_orphaned_blobs


class _Rows:
    def __init__(self, rows): self.rows = rows
    def mappings(self): return self
    def all(self): return self.rows


class _Session:
    def __init__(self, keys):
        self.keys, self.removed, self.asked_for = keys, [], None

    async def execute(self, statement, params):
        if "SELECT storage_key" in str(statement):
            self.asked_for = params["drivers"]
            return _Rows([{"storage_key": k, "storage_driver": "s3"} for k in self.keys])
        if "DELETE FROM storage_blobs" in str(statement):
            self.removed.append(params["key"])

    async def scalar(self, statement, params):
        return 0 if "COUNT(*)" in str(statement) else 1

    async def commit(self): pass


class _Store:
    async def delete(self, key):
        if key == "bad":
            raise OSError("no answer")


@pytest.mark.asyncio
async def test_one_file_that_cannot_be_deleted_keeps_its_row_and_does_not_stop_the_others() -> None:
    session = _Session(["bad", "good"])
    result = await sweep_orphaned_blobs(session, {"s3": _Store()})
    assert session.removed == ["good"] and result["deleted_blobs"] == 1
    assert session.asked_for == ["s3"]
