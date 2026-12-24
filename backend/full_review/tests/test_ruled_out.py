from datetime import date

import pytest

from full_review.ruled_out import ruled_out

OLD, NEW = date(2010, 1, 1), date(2020, 1, 1)


@pytest.mark.parametrize(
    "kind,starts,out",
    [
        ("contract", OLD, False),
        ("contract", NEW, True),
        ("contract", None, False),
        ("", NEW, True),
        ("", None, False),
        ("report", OLD, True),
        ("amendment", NEW, False),
    ],
)
def test_contracts_of_before_2016(kind, starts, out):
    assert ruled_out(kind, starts, wanted="contract", last=date(2015, 12, 31)) == out


def test_without_conditions_every_document_is_read():
    assert not ruled_out("report", NEW) and not ruled_out("", None)


def test_other_kinds_do_not_bring_amendments():
    assert ruled_out("amendment", OLD, wanted="ruling")
