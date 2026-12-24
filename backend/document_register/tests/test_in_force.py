from datetime import date

import pytest

from document_register.in_force import Change, Dated, changes_of_clause, state_on

REGISTER = {
    d.document_id: d
    for d in (
        Dated("law", date(2000, 1, 1)),
        Dated("new law", date(2015, 1, 1)),
        Dated("amendment", date(2010, 1, 1)),
        Dated("undated", None),
        Dated("contract", date(2001, 1, 1), date(2003, 1, 1)),
    )
}
CHANGES = [
    Change("new law", "law", "replaces"),
    Change("amendment", "law", "amends", "ماده:14"),
    Change("undated", "law", "amends"),
]


@pytest.mark.parametrize(
    "document,day,state",
    [
        ("law", date(1999, 1, 1), "not_yet"),
        ("law", date(2012, 1, 1), "in_force"),
        ("law", date(2015, 1, 1), "replaced"),
        ("contract", date(2003, 1, 1), "in_force"),
        ("contract", date(2003, 1, 2), "ended"),
        ("undated", date(2016, 1, 1), "unknown"),
    ],
)
def test_the_state_on_a_day(document, day, state):
    assert state_on(REGISTER[document], day, CHANGES, REGISTER) == state


def test_a_replacement_without_a_date_leaves_the_state_open():
    assert state_on(REGISTER["law"], date(2012, 1, 1), [Change("undated", "law", "replaces")], REGISTER) == "unknown"


def test_the_changes_of_one_clause():
    dated, undated = changes_of_clause("law", "ماده:14", date(2012, 1, 1), CHANGES, REGISTER)
    assert [c.document_id for c in dated] == ["amendment"] and [c.document_id for c in undated] == ["undated"]
    assert changes_of_clause("law", "ماده:15", date(2012, 1, 1), CHANGES, REGISTER)[0] == []
    assert changes_of_clause("law", "ماده:14", date(2009, 1, 1), CHANGES, REGISTER)[0] == []
