from __future__ import annotations

import pytest

from rag_core.embedding_cache import read_vectors, write_vectors


class FakeRedis:
    def __init__(self, used: int = 0, limit: int = 0) -> None:
        self.data: dict[str, bytes] = {}
        self.memory = {"used_memory": used, "maxmemory": limit}
        self.round_trips = 0

    async def mget(self, keys: list[str]) -> list[bytes | None]:
        self.round_trips += 1
        return [self.data.get(k) for k in keys]

    async def info(self, section: str) -> dict[str, int]:
        return self.memory

    def pipeline(self, transaction: bool = True) -> "FakeRedis":
        return self

    def setex(self, key: str, seconds: int, value: bytes) -> None:
        self.data[key] = value

    async def execute(self) -> None:
        self.round_trips += 1


async def test_a_stored_vector_comes_back_and_takes_four_bytes_a_number() -> None:
    redis = FakeRedis()
    await write_vectors(redis, {"a": [0.5, -0.25, 1.0]})
    assert await read_vectors(redis, ["a", "missing"], dimensions=3) == [[0.5, -0.25, 1.0], None]
    assert len(redis.data["a"]) == 12


async def test_many_vectors_take_one_round_trip() -> None:
    redis = FakeRedis()
    await write_vectors(redis, {str(i): [0.5] for i in range(200)})
    await read_vectors(redis, [str(i) for i in range(200)], dimensions=1)
    assert redis.round_trips == 2


async def test_a_vector_of_another_size_is_not_used() -> None:
    redis = FakeRedis()
    await write_vectors(redis, {"a": [0.5, 0.5]})
    assert await read_vectors(redis, ["a"], dimensions=3) == [None]


@pytest.mark.parametrize(("used", "stored"), [(49, True), (51, False)])
async def test_the_cache_leaves_half_of_redis_to_the_job_queue(used: int, stored: bool) -> None:
    redis = FakeRedis(used=used, limit=100)
    await write_vectors(redis, {"a": [0.5]})
    assert bool(redis.data) is stored


async def test_a_redis_that_does_not_answer_only_costs_a_model_call() -> None:
    class Down:
        def __getattr__(self, name: str) -> object:
            raise ConnectionError("down")

    assert await read_vectors(Down(), ["a"], dimensions=1) == [None]
    await write_vectors(Down(), {"a": [0.5]})
    assert await read_vectors(None, ["a"], dimensions=1) == [None]
