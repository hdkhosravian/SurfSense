"""Only the owner changes what an admin may do, whatever role the new rule itself carries."""

from __future__ import annotations

import pytest
from fastapi import HTTPException

from access_control.router import _assert_may_manage


def test_an_admin_manages_people_below_admin() -> None:
    _assert_may_manage("admin", "a", member_uid="b", grant_role="viewer")
    _assert_may_manage("admin", "a", member_uid="b", grant_role="editor")


def test_an_admin_cannot_add_a_rule_for_another_admin() -> None:
    # A deny rule or a lower role on one folder would take that folder from the other admin.
    with pytest.raises(HTTPException) as refusal:
        _assert_may_manage("admin", "a", member_uid="b", grant_role="viewer", member_is_admin=True)
    assert refusal.value.status_code == 403


def test_an_admin_cannot_give_the_admin_role_or_change_their_own_rules() -> None:
    for member, role in (("b", "admin"), ("a", "viewer")):
        with pytest.raises(HTTPException):
            _assert_may_manage("admin", "a", member_uid=member, grant_role=role)


def test_the_owner_manages_everyone() -> None:
    _assert_may_manage("owner", "o", member_uid="b", grant_role="admin", member_is_admin=True)
