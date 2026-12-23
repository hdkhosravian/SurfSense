from __future__ import annotations

import json
from dataclasses import fields

from qdrant_store.filters import SearchScopeFilter, build_filter_spec


def test_domains_and_dates_never_remove_documents() -> None:
    names = {f.name for f in fields(SearchScopeFilter)}
    assert not names & {"domains", "iso_from", "iso_to", "jalali_year", "extra_must"}
    spec = json.dumps(build_filter_spec(SearchScopeFilter(owner_id="o", workspace_id="w")))
    assert "domains" not in spec and "iso_date" not in spec


def test_global_only_scope_leaves_out_the_workspace() -> None:
    scope = SearchScopeFilter(
        owner_id="o", workspace_id="w", global_owner_id="m", include_global_library=True, include_workspace=False
    )
    spec = json.dumps(build_filter_spec(scope))
    assert '"value": "m"' in spec and '"value": "o"' not in spec
