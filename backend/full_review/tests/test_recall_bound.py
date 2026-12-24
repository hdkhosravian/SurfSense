from collections import Counter

import pytest

from full_review.recall_bound import highest_miss_rate, lowest_recall
from full_review.summary import SAMPLE_SIZE, Item, summarise


def test_known_values_of_the_bound():
    assert highest_miss_rate(0, 59) == pytest.approx(0.0495, abs=1e-3)
    assert highest_miss_rate(0, 300) == pytest.approx(0.00994, abs=1e-4)
    assert highest_miss_rate(3, 100) == pytest.approx(0.0757, abs=1e-3)
    assert highest_miss_rate(0, 0) == 1.0


def test_the_lowest_recall():
    assert lowest_recall(80, 900, 0, 300) == pytest.approx(80 / (80 + 900 * 0.009936), abs=1e-3)
    assert lowest_recall(5, 100, 0, 100) == 1.0, "every document that was set aside was read by a person"
    assert lowest_recall(5, 100, 5, 100) == 0.5
    assert lowest_recall(80, 0, 0, 0, unread=20) == 0.8
    assert lowest_recall(0, 0, 0, 0) == 1.0


FOUND = {Item("found", "relevant"): 40}
ASIDE = {Item("not_found", "not_relevant", True): SAMPLE_SIZE, Item("not_found"): 141}


def test_a_bound_needs_the_whole_sample_and_every_decision():
    done = summarise({**FOUND, **ASIDE})
    assert done["total"] == 240 and done["everyDocumentRead"] and 0.79 < done["lowestRecall"] < 0.81
    assert summarise({**FOUND, **ASIDE, Item("not_found", "", True): 1})["lowestRecall"] is None
    assert summarise({**FOUND, **ASIDE, Item("uncertain"): 1})["lowestRecall"] is None
    assert summarise({**FOUND, Item("not_found"): 200})["lowestRecall"] is None


def test_an_unread_document_counts_as_a_possible_miss():
    done = summarise({**FOUND, **ASIDE, Item("unreadable"): 10})
    assert not done["everyDocumentRead"] and done["lowestRecall"] < 0.68


def test_counts_of_a_running_review():
    running = summarise(Counter([Item("pending")] * 3 + [Item("found")]))
    assert running["states"]["pending"] == 3 and running["waiting"] == 1 and running["lowestRecall"] is None
    assert not summarise({})["everyDocumentRead"]


def test_nothing_was_set_aside_so_no_sample_is_needed():
    assert summarise(FOUND)["lowestRecall"] == 1.0
    assert summarise({**FOUND, Item("failed"): 40})["lowestRecall"] == 0.5
