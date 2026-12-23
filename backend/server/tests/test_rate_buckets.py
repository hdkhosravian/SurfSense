"""Reading and confirming must not use up the budget for starting a model."""

import pytest

from server.app import _rate_bucket_for_path


@pytest.mark.parametrize(
    ("method", "bucket"), [("POST", "ai_compute"), ("GET", "api_v2"), ("PATCH", "api_v2"), ("DELETE", "api_v2")]
)
def test_only_starting_work_counts_as_model_use(method, bucket):
    assert _rate_bucket_for_path("/api/v2/questionnaires/rows/r1", method)[0] == bucket
