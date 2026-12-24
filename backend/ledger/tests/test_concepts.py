from ledger.concepts import _BY_NAME, CONCEPTS, concept_key


def test_operating_profit_is_not_net_profit():
    assert concept_key("سود (زیان) عملیاتی") == "operating_profit" != concept_key("سود خالص")


def test_two_wordings_of_one_figure_meet():
    assert concept_key("درآمدهای عملیاتی") == concept_key("درآمد حاصل از فروش") == "revenue"
    assert concept_key("درآمد مالی") == "financial_income"
    assert concept_key("سود (زیان) خالص") == "net_profit"
    assert concept_key("جمع دارائی‌ها") == "total_assets"
    assert concept_key("فروش صادراتی") == "own:فروش صادراتی"
    # The titles of two yearly reports name one figure, or no growth could be calculated.
    assert concept_key("گزارش فروش سال ۱۴۰۲") == concept_key("گزارش فروش ۱۴۰۱") == concept_key("فروش") == "own:فروش"
    assert concept_key("گزارش فروش", {"فروش": "revenue"}) == "revenue"
    assert len(_BY_NAME) == sum(len(c.names) for c in CONCEPTS)
