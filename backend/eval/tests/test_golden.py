import json

import pytest

from eval.golden import Score, read_cases, report, score

TITLES = {"d1": "قرارداد الف", "d2": "قرارداد ب"}


def case(**fields):
    return read_cases(json.dumps({"id": "x", "type": "t", "question": "q", **fields}))[0]


@pytest.mark.parametrize(
    ("expected", "reply", "verdict"),
    [
        ({"values": ["12000000"]}, {"content": "جمع ۱۲ میلیون ریال است [1]."}, "right"),
        ({"values": ["12000000"]}, {"content": "جمع ۱۳ میلیون ریال است [1]."}, "wrong"),
        ({"values": ["-200"]}, {"content": "زیان (۲۰۰) ریال است [1]."}, "right"),
        ({"values": ["12000000"]}, {"abstained": True, "abstentionReason": "پیدا نشد"}, "refused"),
        ({"refuse": True}, {"abstained": True}, "right"),
        ({"refuse": True}, {"content": "۱۲ درصد"}, "wrong"),
        ({"values": ["10"]}, {"calculation": {"result": {"lines": [{"value": "10.00"}]}}}, "right"),
        ({"values": ["10"]}, {"calculation": {"result": {"lines": [{"value": "10"}, {"value": "7"}]}}}, "wrong"),
        ({"documents": ["قرارداد الف"]}, {"listedDocumentIds": ["d1"]}, "right"),
        ({"documents": ["قرارداد الف", "قرارداد ب"]}, {"listedDocumentIds": ["d1"]}, "wrong"),
        ({"documents": ["قرارداد الف"]}, {"listedDocumentIds": ["d1", "d2"]}, "wrong"),
        ({"documents": ["قرارداد الف"]}, {"citations": [{"documentTitle": "قرارداد الف"}]}, "right"),
    ],
)
def test_one_answer(expected, reply, verdict):
    assert score(case(**expected), reply, TITLES).verdict == verdict


def test_a_wrong_answer_costs_more_than_a_refusal():
    text = report([(case(refuse=True), Score("wrong", "guess")), (case(refuse=True), Score("right"))])
    assert "points   -3" in text and "WRONG x: guess" in text
    assert "below 95.0%" in report([(case(refuse=True), Score("right"))])


def test_a_case_without_an_expected_answer_is_refused():
    with pytest.raises(ValueError):
        case()
