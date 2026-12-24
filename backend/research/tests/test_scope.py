"""The SQL condition and the folder rules decide together which documents a person may use."""

from types import SimpleNamespace

from sqlalchemy.dialects import postgresql

from research.scope import ReadScope
from research.scope_parser import parse_container_scope

FOLDERS = [{"id": "legal", "parentId": None, "name": "حقوقی"}, {"id": "secret", "parentId": "legal", "name": "محرمانه"}]


def scope(raw=None, **changes) -> ReadScope:
    fields = {
        "workspace": SimpleNamespace(id="ws", owner_id="boss"),
        "caller_uid": "boss",
        "role": "owner",
        "gate": None,
        "folders": FOLDERS,
        "global_folders": [],
        "workspace_scope": parse_container_scope(raw, FOLDERS),
        "global_scope": parse_container_scope(None, []),
        "include_global_library": False,
    }
    return ReadScope(**fields | changes)


def sql(parts) -> str:
    return " AND ".join(
        str(p.compile(dialect=postgresql.dialect(), compile_kwargs={"literal_binds": True})) for p in parts
    )


def test_a_scope_with_nothing_chosen_reads_nothing():
    empty = scope({"all": False})
    assert empty.is_empty and "false" in sql(empty.filters())


def test_a_member_never_gets_a_denied_document_or_folder():
    gate = SimpleNamespace(
        allowed_folder_ids=["legal"], denied_folder_ids=["secret"], allowed_document_ids=[], denied_document_ids=["d1"]
    )
    member = scope(
        role="viewer",
        gate=gate,
        caller_uid="guest",
        allowed_folders=("legal",),
        denied_folders=("secret",),
        denied_docs=("d1",),
    )
    where = sql(member.filters())
    assert "documents.owner_id = 'boss'" in where and "documents.container_id = 'ws'" in where
    assert "NOT IN ('d1')" in where and "NOT IN ('secret')" in where
    assert member.readable("d2", "workspace", "legal")
    assert not member.readable("d1", "workspace", "legal")
    assert not member.readable("d2", "workspace", "secret")
    assert not member.readable("d2", "workspace", None)


def test_the_library_part_holds_only_the_callers_own_shared_documents():
    where = sql([scope(include_global_library=True).condition()])
    assert "documents.container_type = 'global_library'" in where
    assert where.count("documents.owner_id = 'boss'") == 2 and "default_shared_to_workspaces" in where


def test_named_documents_narrow_the_scope_and_never_widen_it():
    where = sql(scope().filters(document_ids=["d9"], include_superseded=False))
    assert "documents.container_id = 'ws'" in where and "IN ('d9')" in where and "is_superseded IS false" in where
