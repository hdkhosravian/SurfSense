"""An upload's yes/no fields must keep "not sent" apart from "no": offline mode depends on it."""

from __future__ import annotations

import pytest

from ingestion.router import form_flag, router


@pytest.mark.parametrize(
    ("values", "flag"),
    [((None, None), None), ((None, "true"), True), (("1", None), True), ((None, "false"), False), (("", None), None)],
)
def test_flag_from_either_spelling(values, flag):
    assert form_flag(*values) is flag


def test_upload_declares_no_boolean_form_field():
    """FastAPI turns a missing boolean form field into False, which would hide the other spelling."""
    upload = next(r for r in router.routes if r.path.endswith("/ingestion/upload") or r.path == "/upload")
    assert not [f.name for f in upload.dependant.body_params if "bool" in str(f.field_info.annotation)]
