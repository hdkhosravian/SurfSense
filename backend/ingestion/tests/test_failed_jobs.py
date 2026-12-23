from __future__ import annotations

from blob_store.protocol import BlobNotFoundError
from ingestion.failed_jobs import IngestionFailure, failure_message


def test_messages_written_for_the_user_are_shown() -> None:
    assert failure_message(IngestionFailure("نمایه‌سازی خاموش است.")) == "نمایه‌سازی خاموش است."
    assert "دوباره بارگذاری" in failure_message(BlobNotFoundError("tenants/u/blobs/ab/abcdef"))


def test_other_errors_never_quote_the_document() -> None:
    shown = failure_message(RuntimeError("[parameters: ('متن محرمانه قرارداد', 'secret')]"))
    assert "محرمانه" not in shown and "secret" not in shown and "RuntimeError" in shown
