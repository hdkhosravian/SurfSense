from datetime import date

from document_register.read_header import basis_in, read_header

PAGE = """شرکت سیمان آلفا (سهامی عام)
صورت‌های مالی تلفیقی
برای سال مالی منتهی به ۲۹ اسفند ۱۴۰۲
(حسابرسی شده)
تاریخ تأیید: ۱۴۰۳/۰۴/۱۰
"""


def test_the_first_page_of_a_report():
    header = read_header("گزارش", PAGE)
    assert (header.company, header.basis, header.audited) == ("سیمان آلفا", "consolidated", True)
    assert header.issued_on == date(2024, 6, 30)
    assert (header.period.start, header.period.end) == (date(2023, 3, 21), date(2024, 3, 19))
    assert header.evidence["period"] == "سال مالی منتهی به 29 اسفند 1402"


def test_a_half_year_report_and_a_date_from_right_to_left():
    header = read_header("", "ترازنامه\nدوره مالی شش ماهه منتهی به 31/06/1403\nحسابرسی نشده")
    assert header.period.months == 6 and header.audited is False and header.company == ""


def test_a_contract_has_no_report_header():
    assert read_header("قرارداد", "شرکت آلفا (سهامی خاص) و شرکت بتا (سهامی خاص)") == read_header("", "")


def test_both_bases_on_one_page_settle_nothing():
    assert basis_in("صورت‌های مالی تلفیقی و جداگانه") == ""


def test_a_sales_report_takes_its_period_from_its_name():
    header = read_header("فروش.md", "# گزارش فروش ماهانه شعب - خرداد ۱۴۰۳\n\nفروش پنج شعبه")
    assert (header.period.start, header.period.end) == (date(2024, 5, 21), date(2024, 6, 20))
    assert header.evidence == {"period": "گزارش فروش ماهانه شعب - خرداد ۱۴۰۳"} and header.company == ""
    assert read_header("گزارش فروش 1402.xlsx", "شعبه | فروش").period.end == date(2024, 3, 19)


def test_a_name_with_two_periods_or_one_day_settles_nothing():
    for name in ("گزارش مقایسه 1401 و 1402", "گزارش مورخ 1402/06/31", "قرارداد 1402"):
        assert read_header(name, "").period is None, name
