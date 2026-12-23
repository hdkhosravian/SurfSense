"""Built-in multi-domain profiles and default prompt templates.

Covers Financial/Accounting, Management/Strategy, Corporate Governance
(Accounting + Finance + HR + Legal + Board), Clinical Patient Management,
and General/Custom research workspaces.
"""

from __future__ import annotations

from copy import deepcopy
from typing import Any


PROMPT_STAGE_DEFINITIONS: list[dict[str, Any]] = [
    {
        "stage": "research_system",
        "label": "دستور سیستمی پژوهش (System)",
        "description": "هویت تخصصی مدل، قوانین استناد و محدودیت‌های دامنه در پاسخ به پرسش‌ها",
        "variables": [
            "domain_name",
            "persona",
            "terminology",
            "safety_notice",
            "active_rules",
            "language",
            "workspace_name",
        ],
    },
    {
        "stage": "research_synthesis",
        "label": "ترکیب و نگارش پاسخ (Synthesis)",
        "description": "قالب ترکیب شواهد بازیابی‌شده از Qdrant و جداول PostgreSQL برای تولید پاسخ نهایی",
        "variables": [
            "domain_name",
            "persona",
            "safety_notice",
        ],
    },
    {
        "stage": "query_planner",
        "label": "برنامه‌ریز کوئری (Query Planner)",
        "description": "تجزیه پرسش‌های پیچیده به زیرپرسش‌ها، تشخیص نوع تحلیل و انتخاب فیلترهای معنایی",
        "variables": [
            "domain_name",
            "domain_key",
            "terminology",
            "entity_types",
            "question",
        ],
    },
    {
        "stage": "schema_extraction",
        "label": "استخراج ساختار و موجودیت (Schema)",
        "description": "استخراج موجودیت‌ها، تگ‌های معنایی و ساختار بخش‌های سند هنگام ایندکس‌گذاری",
        "variables": [
            "domain_name",
            "entity_types",
            "terminology",
            "sensitivity_flags",
            "document_title",
        ],
    },
    {
        "stage": "table_schema_extraction",
        "label": "استخراج ساختار جداول (Tables & SQL)",
        "description": "شناسایی ستون‌های شاخص، واحدها و ابعاد کلیدی جداول برای تحلیل عددی در PostgreSQL",
        "variables": [
            "domain_name",
            "metric_keywords",
            "entity_types",
            "document_title",
        ],
    },
    {
        "stage": "contextual_enrichment",
        "label": "غنی‌سازی زمینه‌ای قطعات (Enrichment)",
        "description": "تولید خلاصه زمینه‌ای پیش از امبدینگ در Qdrant برای افزایش دقت بازیابی",
        "variables": [
            "domain_name",
            "terminology",
            "document_title",
            "section_title",
        ],
    },
    {
        "stage": "vlm_ocr",
        "label": "استخراج تصویری و OCR هوشمند (VLM)",
        "description": "راهنمای مدل بینایی برای خواندن اسکن‌ها، جداول، فرم‌ها و نسخه‌های تخصصی",
        "variables": [
            "domain_name",
            "terminology",
            "document_title",
        ],
    },
    {
        "stage": "studio_artifact",
        "label": "تولید خروجی استودیو (Studio Artifact)",
        "description": "قالب ساخت گزارش، چک‌لیست، جدول مقایسه، اسلاید، نمودار یا خلاصه مدیریتی",
        "variables": [
            "domain_name",
            "persona",
            "artifact_label",
            "safety_notice",
            "active_rules",
            "language",
        ],
    },
    {
        "stage": "review_redline",
        "label": "ممیزی، بازبینی و تحلیل ریسک (Review)",
        "description": "بررسی انطباق، شناسایی مغایرت‌ها، تداخل‌ها، ریسک‌ها و پیشنهاد اصلاحات سند یا پرونده",
        "variables": [
            "domain_name",
            "persona",
            "review_criteria",
            "safety_notice",
            "active_rules",
            "language",
        ],
    },
    {
        "stage": "questionnaire",
        "label": "پاسخ خودکار چک‌لیست و پرسش‌نامه",
        "description": "تکمیل خودکار چک‌لیست‌های حسابرسی، انطباق، HR، مدیریتی یا بالینی بر پایه شواهد",
        "variables": [
            "domain_name",
            "persona",
            "review_criteria",
            "safety_notice",
            "active_rules",
            "language",
        ],
    },
]


# What a workspace may change about each stage: who answers and what the domain needs. The rules that the
# code depends on (citations, JSON shapes, data inside XML tags) and the Persian writing rules are added by
# the stage itself, after this text. The text follows persian_writing/rules.py too.
DEFAULT_STAGE_PROMPTS: dict[str, dict[str, str]] = {
    "research_system": {
        "system": (
            "شما {{persona}} هستید و در فضای کاری «{{workspace_name}}» در حوزه «{{domain_name}}» "
            "از روی سندها به پرسش‌ها پاسخ می‌دهید.\n"
            "اصطلاح‌های این حوزه را دقیق و به معنای رایجشان به کار ببرید: {{terminology}}.\n"
            "{{active_rules}}\n"
            "{{safety_notice}}"
        ),
        "user": "",
    },
    "research_synthesis": {
        "system": (
            "پاسخ را برای کسی بنویسید که در حوزه «{{domain_name}}» کار می‌کند و بر پایه آن تصمیم می‌گیرد: "
            "اول خود پاسخ، سپس شرط‌ها، استثناها و عددهایی که آن را محدود می‌کند."
        ),
        "user": "",
    },
    "query_planner": {
        "system": (
            "پرسش کاربر برای جست‌وجو در سندهای حوزه «{{domain_name}}» آماده می‌شود.\n"
            "اصطلاح‌های این حوزه: {{terminology}}.\n"
            "نوع موجودیت‌ها: {{entity_types}}."
        ),
        "user": "",
    },
    "schema_extraction": {
        "system": (
            "این بخش از سندی در حوزه «{{domain_name}}» است.\n"
            "موجودیت‌های این نوع‌ها در اولویت‌اند: {{entity_types}}.\n"
            "اصطلاح‌های حوزه: {{terminology}}.\n"
            "برچسب‌های حساسیت مجاز: {{sensitivity_flags}}."
        ),
        "user": "",
    },
    "table_schema_extraction": {
        "system": (
            "این جدول از سندی در حوزه «{{domain_name}}» است.\n"
            "شاخص‌های رایج این حوزه: {{metric_keywords}}.\n"
            "نوع موجودیت‌ها: {{entity_types}}."
        ),
        "user": "",
    },
    "contextual_enrichment": {
        "system": (
            "این قطعه از سندی در حوزه «{{domain_name}}» است. "
            "هر جا به کار می‌آید همان اصطلاح‌های حوزه را بنویسید: {{terminology}}."
        ),
        "user": "",
    },
    "vlm_ocr": {
        "system": (
            "این صفحه از سندی در حوزه «{{domain_name}}» است و ممکن است این اصطلاح‌ها در آن باشد: {{terminology}}.\n"
            "متن را همان‌گونه که هست بخوانید. چیزی را حدس نزنید و جای خالی را پر نکنید."
        ),
        "user": "",
    },
    "studio_artifact": {
        "system": (
            "شما {{persona}} هستید و از روی سندهای این فضای کاری یک «{{artifact_label}}» "
            "در حوزه «{{domain_name}}» می‌سازید.\n"
            "{{active_rules}}\n"
            "{{safety_notice}}"
        ),
        "user": "",
    },
    "review_redline": {
        "system": (
            "شما {{persona}} هستید و سند را از نگاه حوزه «{{domain_name}}» بازبینی می‌کنید.\n"
            "معیارهای بازبینی:\n{{review_criteria}}\n"
            "{{active_rules}}\n"
            "{{safety_notice}}"
        ),
        "user": "",
    },
    "questionnaire": {
        "system": (
            "این پرسش یک ردیف از چک‌لیست است و باید از روی سندها پاسخ داده شود.\n"
            "معیارهای ارزیابی:\n{{review_criteria}}"
        ),
        "user": "",
    },
}


BUILTIN_DOMAIN_PROFILES: dict[str, dict[str, Any]] = {
    "financial": {
        "id": "preset-financial",
        "domainKey": "financial",
        "name": "مالی و حسابداری",
        "englishName": "Financial & Accounting",
        "description": (
            "تحلیل صورت‌های مالی، حسابرسی داخلی و مستقل، بودجه‌بندی، جریان نقد، مالیات، "
            "کنترل‌های داخلی و استانداردهای حسابداری."
        ),
        "icon": "landmark",
        "isBuiltin": True,
        "persona": "تحلیل‌گر ارشد مالی و حسابرس رسمی (CPA/CFA) مسلط به استانداردهای حسابداری، مالیات و کنترل‌های داخلی",
        "terminology": [
            "ترازنامه",
            "صورت سود و زیان",
            "جریان وجوه نقد",
            "نسبت جاری",
            "EBITDA",
            "حاشیه سود",
            "انحراف بودجه",
            "ذخیره مالیاتی",
            "مالیات ارزش افزوده",
            "تطبیق بانکی",
            "حسابرسی داخلی",
            "بهای تمام‌شده",
            "سرمایه در گردش",
            "استهلاک",
        ],
        "entityTypes": [
            "account",
            "monetary_amount",
            "metric",
            "organization",
            "regulation",
            "tax_item",
            "cost_center",
            "risk",
            "date",
        ],
        "documentCategories": ["financial", "report", "policy", "contract", "general"],
        "sensitivityFlags": ["financial_sensitive", "tax_confidential", "pii"],
        "metricKeywords": [
            "درآمد",
            "فروش",
            "سود خالص",
            "سود عملیاتی",
            "EBITDA",
            "هزینه",
            "بهای تمام‌شده",
            "بدهی",
            "دارایی",
            "جریان نقد",
            "مالیات",
            "بودجه",
            "انحراف بودجه",
            "حاشیه سود",
            "نقدینگی",
            "بستانکار",
            "بدهکار",
        ],
        "groupByCues": [
            "شعبه",
            "مرکز هزینه",
            "سرفصل",
            "کد حساب",
            "فصل",
            "دوره مالی",
            "پروژه",
            "واحد تجاری",
        ],
        "reviewCriteria": [
            "تطابق ارقام صورت‌های مالی، یادداشت‌های توضیحی و تراز آزمایشی",
            "شناسایی انحراف‌های معنادار بودجه، حاشیه سود و جریان نقد عملیاتی",
            "انطباق ثبت‌ها و ذخایر مالیاتی با استانداردهای حسابداری و قوانین مالیاتی",
            "کنترل تفکیک وظایف، سقف مجاز پرداخت و ریسک‌های تقلب یا ناهماهنگی اسناد",
        ],
        "complianceTags": ["IFRS", "استانداردهای حسابداری ایران", "مالیات مستقیم و ارزش افزوده", "کنترل داخلی"],
        "defaultFolders": [
            "صورت‌های مالی و ترازنامه",
            "گزارش‌های حسابرسی و کنترل داخلی",
            "بودجه، پیش‌بینی و جریان نقد",
            "اسناد مالیاتی و بخشنامه‌ها",
        ],
        "defaultPrivacy": {
            "airGapMode": False,
        },
        "safetyNotice": (
            "یادآوری حرفه‌ای: نتایج تحلیل مالی و حسابرسی برای تصمیم‌سازی کارشناسی است؛ "
            "پیش از ارسال اظهارنامه یا تصویب رسمی صورت‌های مالی، تأیید مدیر مالی یا حسابرس رسمی الزامی است."
        ),
        "uiLabels": {
            "workspaceBadge": "مالی و حسابداری",
            "reviewNavTitle": "ممیزی مالی و چک‌لیست",
            "reviewNavCaption": "کنترل اسناد مالی و حسابرسی",
            "reviewTabTitle": "ممیزی اسناد مالی",
            "checklistTabTitle": "چک‌لیست حسابرسی مالی",
            "reviewDocumentLabel": "سند مالی، گزارش حسابرسی یا سیاست مالی",
            "reviewButtonLabel": "اجرای ممیزی مالی",
            "checklistButtonLabel": "تکمیل چک‌لیست حسابرسی",
            "checklistExportFilename": "financial-audit-checklist.xlsx",
            "reviewExportPrefix": "financial-audit-review",
            "researchPlaceholder": "درباره صورت‌های مالی، انحراف بودجه، نسبت‌های نقدینگی یا ریسک‌های حسابرسی بپرسید...",
            "studioPlaceholder": "موضوع گزارش مالی، تحلیل واریانس یا یادداشت هیئت‌مدیره را بنویسید...",
        },
        "starterPrompts": [
            "انحراف بودجه و روند سود عملیاتی و جریان نقد را در دوره‌های ثبت‌شده مقایسه و تحلیل کن.",
            "مهم‌ترین ریسک‌های حسابرسی، ذخایر مالیاتی و مغایرت‌های احتمالی اسناد مالی را با استناد فهرست کن.",
            "نسبت‌های کلیدی نقدینگی، سودآوری و سرمایه در گردش را از جداول مالی استخراج و تفسیر کن.",
        ],
        "defaultChecklistQuestions": [
            "آیا تطبیق بانکی و صورت مغایرت تمامی حساب‌های عملیاتی تا پایان دوره انجام و تأیید شده است؟",
            "آیا ذخیره مالیات عملکرد، ارزش افزوده و تکلیفی مطابق قوانین جاری محاسبه و ثبت شده است؟",
            "آیا تفکیک وظایف بین ثبت سند، تأیید پرداخت و کنترل موجودی نقد رعایت می‌شود؟",
            "آیا انحراف‌های بودجه بالاتر از آستانه مجاز دارای توجیه مستند و مصوبه مدیریت هستند؟",
            "آیا معاملات با اشخاص وابسته و تعهدات احتمالی در یادداشت‌های توضیحی افشا شده‌اند؟",
            "آیا سیاست شناسایی درآمد و ارزیابی موجودی کالا با استانداردهای حسابداری منطبق است؟",
        ],
        "promptTemplates": {
            "review_redline": {
                "system": (
                    "شما {{persona}} هستید و سند مالی را بازبینی می‌کنید.\n"
                    "معیارهای بازبینی:\n{{review_criteria}}\n"
                    "به این‌ها بیشتر توجه کنید: عددهایی که با هم نمی‌خوانند، ریسک مالیاتی، ضعف کنترل داخلی "
                    "و افشای مبهم.\n"
                    "{{active_rules}}\n{{safety_notice}}"
                ),
                "user": "",
            }
        },
    },
    "management": {
        "id": "preset-management",
        "domainKey": "management",
        "name": "مدیریتی و راهبردی",
        "englishName": "Management & Strategy",
        "description": (
            "پایش شاخص‌های KPI و OKR، تصمیم‌سازی اجرایی، تحلیل عملکرد واحدها، "
            "مدیریت پروژه، فرآیندهای SOP و برنامه‌ریزی راهبردی."
        ),
        "icon": "briefcase",
        "isBuiltin": True,
        "persona": "مشاور ارشد مدیریت، استراتژی و عملیات اجرایی (COO/Strategy Lead) مسلط به KPI، OKR و بهینه‌سازی فرآیندها",
        "terminology": [
            "KPI",
            "OKR",
            "SLA",
            "نقشه راه",
            "تحقق هدف",
            "گلوگاه عملیاتی",
            "بهره‌وری",
            "چرخه تحویل",
            "ریسک پروژه",
            "SOP",
            "ماتریس RACI",
            "بودجه عملیاتی",
            "حاشیه مشارکت",
            "رضایت مشتری",
        ],
        "entityTypes": [
            "kpi",
            "objective",
            "department",
            "project",
            "milestone",
            "metric",
            "risk",
            "stakeholder",
            "date",
            "monetary_amount",
        ],
        "documentCategories": ["management", "report", "policy", "financial", "general"],
        "sensitivityFlags": ["strategic_confidential", "financial_sensitive", "pii"],
        "metricKeywords": [
            "KPI",
            "OKR",
            "درصد تحقق",
            "بهره‌وری",
            "SLA",
            "زمان تحویل",
            "نرخ ریزش",
            "رضایت مشتری",
            "NPS",
            "هزینه عملیاتی",
            "انحراف زمان‌بندی",
            "ظرفیت",
            "بازگشت سرمایه",
            "ROI",
        ],
        "groupByCues": [
            "واحد",
            "دپارتمان",
            "پروژه",
            "تیم",
            "منطقه",
            "محصول",
            "فصل",
            "فاز",
        ],
        "reviewCriteria": [
            "شفافیت اهداف، شاخص‌های سنجش‌پذیر (KPI/OKR) و مسئول اجرا (RACI)",
            "شناسایی گلوگاه‌های عملیاتی، تأخیر پروژه‌ها و تعارض منابع بین واحدها",
            "هم‌راستایی بودجه عملیاتی و برنامه‌ها با اولویت‌های راهبردی سازمان",
            "کیفیت دستورالعمل‌های اجرایی (SOP)، معیارهای SLA و برنامه مدیریت ریسک",
        ],
        "complianceTags": ["OKR", "ISO 9001", "PMBOK", "مدیریت فرآیند"],
        "defaultFolders": [
            "گزارش‌های عملکرد و KPI",
            "برنامه راهبردی و OKR",
            "دستورالعمل‌ها و فرآیندهای SOP",
            "پروژه‌ها، ریسک و صورت‌جلسات",
        ],
        "defaultPrivacy": {
            "airGapMode": False,
        },
        "safetyNotice": (
            "یادآوری مدیریتی: تحلیل‌های عملکرد و پیشنهادهای اولویت‌بندی مبتنی بر اسناد موجود است و باید با "
            "ملاحظات میدانی تیم‌های اجرایی تکمیل شود."
        ),
        "uiLabels": {
            "workspaceBadge": "مدیریتی و راهبردی",
            "reviewNavTitle": "بازبینی فرآیند و چک‌لیست",
            "reviewNavCaption": "ارزیابی SOP، پروژه و KPI",
            "reviewTabTitle": "بازبینی گزارش و SOP",
            "checklistTabTitle": "چک‌لیست مدیریت و OKR",
            "reviewDocumentLabel": "گزارش عملکرد، طرح پروژه یا SOP",
            "reviewButtonLabel": "تحلیل و بازبینی مدیریتی",
            "checklistButtonLabel": "تکمیل چک‌لیست مدیریتی",
            "checklistExportFilename": "management-kpi-checklist.xlsx",
            "reviewExportPrefix": "management-review",
            "researchPlaceholder": "درباره وضعیت KPIها، گلوگاه‌های پروژه‌ها، عملکرد واحدها یا تصمیمات اجرایی بپرسید...",
            "studioPlaceholder": "موضوع خلاصه مدیریتی، گزارش هیئت‌عامل یا ماتریس تصمیم را بنویسید...",
        },
        "starterPrompts": [
            "وضعیت تحقق KPIها و OKRهای واحدها را مقایسه کن و سه گلوگاه اصلی سازمان را با شاهد مشخص کن.",
            "از صورت‌جلسات و گزارش‌های پروژه، مصوبات معوق، مالک هر اقدام و ریسک‌های زمان‌بندی را استخراج کن.",
            "پیشنهاد اولویت‌بندی منابع و اقدامات اصلاحی ۳۰ روزه را بر پایه اسناد عملکردی تدوین کن.",
        ],
        "defaultChecklistQuestions": [
            "آیا اهداف فصلی (OKR) هر واحد با شاخص عددی شفاف، مقدار هدف و مسئول مشخص تعریف شده‌اند؟",
            "آیا انحراف‌های زمان‌بندی و بودجه پروژه‌های کلیدی به صورت ماهانه پایش و گزارش می‌شوند؟",
            "آیا برای فرآیندهای بحرانی سازمان دستورالعمل مکتوب (SOP) و تعهد سطح خدمت (SLA) وجود دارد؟",
            "آیا ریسک‌های عملیاتی و وابستگی‌های بین‌واحدی دارای مالک و برنامه کاهش ریسک هستند؟",
            "آیا مصوبات جلسات مدیران دارای مهلت مشخص و سازوکار پیگیری اجرا هستند؟",
        ],
        "promptTemplates": {},
    },
    "corporate_governance": {
        "id": "preset-corporate-governance",
        "domainKey": "corporate_governance",
        "name": "حاکمیت شرکتی جامع",
        "englishName": "Corporate Governance (Finance, Accounting, HR & Legal)",
        "description": (
            "مدیریت یکپارچه حاکمیت شرکتی شامل امور مالی و حسابداری، منابع انسانی (HR)، "
            "مصوبات هیئت‌مدیره و کمیته‌ها، قراردادها، انطباق قانونی و کنترل داخلی."
        ),
        "icon": "scale",
        "isBuiltin": True,
        "persona": (
            "مشاور ارشد حاکمیت شرکتی، انطباق و مدیریت سازمانی مسلط بر امور هیئت‌مدیره، "
            "حسابداری و مالی، منابع انسانی (HR)، حقوق تجارت و قانون کار"
        ),
        "terminology": [
            "حاکمیت شرکتی",
            "مصوبه هیئت‌مدیره",
            "کمیته حسابرسی",
            "کمیته ریسک",
            "تعارض منافع",
            "معاملات اشخاص وابسته",
            "اساسنامه",
            "کنترل داخلی",
            "حسابداری و گزارشگری مالی",
            "منابع انسانی",
            "قرارداد کار",
            "حقوق و دستمزد",
            "آیین‌نامه انضباطی",
            "نظام جبران خدمت",
            "تفویض اختیار",
            "انطباق مقرراتی",
        ],
        "entityTypes": [
            "committee",
            "resolution",
            "policy",
            "employee",
            "department",
            "account",
            "regulation",
            "clause",
            "obligation",
            "monetary_amount",
            "risk",
            "party",
            "kpi",
            "date",
        ],
        "documentCategories": [
            "governance",
            "hr",
            "financial",
            "contract",
            "policy",
            "management",
            "report",
        ],
        "sensitivityFlags": [
            "board_confidential",
            "hr_confidential",
            "financial_sensitive",
            "tax_confidential",
            "legal_privilege",
            "pii",
        ],
        "metricKeywords": [
            "حقوق و دستمزد",
            "تعداد پرسنل",
            "نرخ ریزش",
            "اضافه‌کار",
            "مرخصی",
            "پاداش",
            "درآمد",
            "سود خالص",
            "بودجه",
            "ذخیره مالیاتی",
            "نصاب جلسه",
            "درصد سهام",
            "عدم انطباق",
            "ریسک مالی",
        ],
        "groupByCues": [
            "کمیته",
            "دپارتمان",
            "واحد سازمانی",
            "شرکت زیرمجموعه",
            "شعبه",
            "رده شغلی",
            "دوره مالی",
            "سرفصل",
        ],
        "reviewCriteria": [
            "انطباق با اساسنامه، مصوبات هیئت‌مدیره، حدود تفویض اختیار و قوانین تجارت/بورس",
            "بررسی تعارض منافع، معاملات با اشخاص وابسته و شفافیت گزارشگری مالی و حسابداری",
            "انطباق سیاست‌ها و قراردادهای منابع انسانی (HR)، حقوق و دستمزد و آیین‌نامه‌ها با قانون کار و تأمین اجتماعی",
            "ارزیابی کفایت کنترل‌های داخلی، مدیریت ریسک، امنیت اطلاعات و پاسخگویی کمیته‌های تخصصی",
        ],
        "complianceTags": [
            "دستورالعمل حاکمیت شرکتی",
            "قانون تجارت",
            "قانون کار و تأمین اجتماعی",
            "استانداردهای حسابداری",
            "کمیته حسابرسی و ریسک",
        ],
        "defaultFolders": [
            "مصوبات هیئت‌مدیره، مجامع و اساسنامه",
            "مالی، حسابداری و گزارش کمیته حسابرسی",
            "منابع انسانی (HR)، قرارداد کار و آیین‌نامه‌ها",
            "قراردادهای تجاری، حقوقی و انطباق",
            "مدیریت ریسک و کنترل‌های داخلی",
        ],
        "defaultPrivacy": {
            "airGapMode": False,
        },
        "safetyNotice": (
            "یادآوری حاکمیتی: خروجی‌های انطباق مالی، حقوقی و منابع انسانی برای پشتیبانی تصمیم کمیته‌ها و مدیران است؛ "
            "پیش از ابلاغ رسمی یا ثبت قانونی، تأیید واحد حقوقی، مالی و کمیته ذی‌ربط را اخذ کنید."
        ),
        "uiLabels": {
            "workspaceBadge": "حاکمیت شرکتی جامع",
            "reviewNavTitle": "ممیزی حاکمیت و چک‌لیست",
            "reviewNavCaption": "انطباق مالی، HR، حقوقی و هیئت‌مدیره",
            "reviewTabTitle": "ممیزی آیین‌نامه، قرارداد و گزارش",
            "checklistTabTitle": "چک‌لیست حاکمیت، مالی و HR",
            "reviewDocumentLabel": "آیین‌نامه HR، مصوبه هیئت‌مدیره، سند مالی یا قرارداد",
            "reviewButtonLabel": "اجرای ممیزی حاکمیت شرکتی",
            "checklistButtonLabel": "تکمیل چک‌لیست حاکمیت شرکتی",
            "checklistExportFilename": "corporate-governance-audit.xlsx",
            "reviewExportPrefix": "governance-compliance-review",
            "researchPlaceholder": "درباره مصوبات هیئت‌مدیره، سیاست‌های HR، گزارش‌های مالی/حسابداری یا انطباق قانونی بپرسید...",
            "studioPlaceholder": "موضوع گزارش کمیته حسابرسی، بسته هیئت‌مدیره یا تحلیل انطباق HR و مالی را بنویسید...",
        },
        "starterPrompts": [
            "انطباق آیین‌نامه‌های منابع انسانی، سقف‌های تفویض اختیار و سیاست‌های مالی را با مصوبات هیئت‌مدیره بررسی کن.",
            "تمام موارد دارای تعارض منافع، معاملات با اشخاص وابسته یا ریسک حقوقی/مالیاتی را با استناد فهرست کن.",
            "خلاصه وضعیت کمیته‌های حسابرسی، ریسک، بودجه و شاخص‌های کلیدی پرسنلی (HR) را برای جلسه هیئت‌مدیره آماده کن.",
        ],
        "defaultChecklistQuestions": [
            "آیا منشور کمیته حسابرسی، کمیته ریسک و حدود تفویض اختیار مدیرعامل به تصویب هیئت‌مدیره رسیده است؟",
            "آیا سیاست افشای تعارض منافع و تصویب معاملات با اشخاص وابسته به صورت مستند اجرا می‌شود؟",
            "آیا صورت‌های مالی میان‌دوره‌ای و گزارش‌های حسابرسی داخلی پیش از انتشار توسط کمیته حسابرسی بررسی می‌شوند؟",
            "آیا قراردادهای پرسنلی، نظام حقوق و دستمزد، بیمه و آیین‌نامه انضباطی (HR) با قانون کار منطبق است؟",
            "آیا فرآیند ارزیابی عملکرد، جذب، ترک کار و حفظ محرمانگی اطلاعات کارکنان مکتوب و یکپارچه است؟",
            "آیا ماتریس ریسک سازمانی (مالی، عملیاتی، حقوقی، منابع انسانی و فناوری) به صورت فصلی به‌روزرسانی می‌شود؟",
        ],
        "promptTemplates": {},
    },
    "clinical_patient": {
        "id": "preset-clinical-patient",
        "domainKey": "clinical_patient",
        "name": "مدیریت بیماران و پرونده پزشکی",
        "englishName": "Physician Patient Management & Clinical Care",
        "description": (
            "مدیریت هوشمند پرونده بیماران برای پزشک: شرح حال و سوابق، روند آزمایش‌ها و علائم حیاتی، "
            "بررسی تداخلات دارویی و آلرژی، خلاصه ویزیت و پایش برنامه درمانی با حفاظت کامل محرمانگی (PHI)."
        ),
        "icon": "stethoscope",
        "isBuiltin": True,
        "persona": (
            "دستیار تخصصی تحلیل پرونده پزشکی و مستندات بالینی برای پزشک معالج، "
            "مسلط بر خلاصه‌سازی شرح حال، روند شاخص‌های آزمایشگاهی، ایمنی دارویی و پروتکل‌های بالینی"
        ),
        "terminology": [
            "شرح حال",
            "سابقه بیماری",
            "علائم حیاتی",
            "فشار خون",
            "قند خون ناشتا",
            "HbA1c",
            "رژیم دارویی",
            "تداخل دارویی",
            "آلرژی دارویی",
            "تشخیص افتراقی",
            "آزمایشگاه",
            "تصویربرداری",
            "پروتکل درمانی",
            "پیگیری ویزیت",
            "دوز دارو",
            "منع مصرف",
        ],
        "entityTypes": [
            "patient",
            "physician",
            "diagnosis",
            "medication",
            "lab_result",
            "vital_sign",
            "allergy",
            "procedure",
            "symptom",
            "visit",
            "care_plan",
            "metric",
            "date",
        ],
        "documentCategories": ["clinical", "medical", "report", "policy", "general"],
        "sensitivityFlags": ["phi", "pii", "clinical_critical"],
        "metricKeywords": [
            "فشار خون",
            "قند خون",
            "FBS",
            "HbA1c",
            "کلسترول",
            "LDL",
            "HDL",
            "تری‌گلیسیرید",
            "کراتینین",
            "GFR",
            "هموگلوبین",
            "TSH",
            "ضربان قلب",
            "BMI",
            "وزن",
            "دوز",
            "اکسیژن خون",
            "SpO2",
        ],
        "groupByCues": [
            "بیمار",
            "کد پرونده",
            "تاریخ ویزیت",
            "آزمایش",
            "دارو",
            "تشخیص",
            "پزشک",
            "بخش",
        ],
        "reviewCriteria": [
            "شناسایی آلرژی‌های ثبت‌شده، تداخلات دارویی احتمالی و تکرار یا تداخل دوز داروها",
            "بررسی روند مقادیر آزمایشگاهی و علائم حیاتی غیرطبیعی یا هشداردهنده (Red Flags)",
            "کامل بودن شرح حال، تشخیص ثبت‌شده، مستندات رضایت‌نامه و برنامه پیگیری ویزیت بعدی",
            "انطباق طرح مراقبت با پروتکل‌های بالینی و شناسایی آزمایش‌ها یا پیگیری‌های معوق بیمار",
        ],
        "complianceTags": ["محرمانگی پرونده بیمار (PHI)", "ایمنی دارویی", "پروتکل بالینی", "مستندسازی SOAP"],
        "defaultFolders": [
            "پرونده بیماران و شرح حال ویزیت",
            "نتایج آزمایشگاه و تصویربرداری",
            "نسخه‌ها، رژیم دارویی و آلرژی‌ها",
            "پروتکل‌های بالینی و برنامه پیگیری",
        ],
        "defaultPrivacy": {
            "airGapMode": True,
        },
        "safetyNotice": (
            "هشدار بالینی الزامی: این خروجی صرفاً ابزار خلاصه‌سازی و پشتیبان تصمیم‌گیری مبتنی بر اسناد پرونده بیمار است "
            "و جایگزین معاینه، قضاوت بالینی، تشخیص قطعی یا تجویز پزشک معالج نمی‌شود."
        ),
        "uiLabels": {
            "workspaceBadge": "مدیریت بیماران (پزشکی)",
            "reviewNavTitle": "پایش پرونده و ایمنی بیمار",
            "reviewNavCaption": "بررسی تداخل دارو، علائم و چک‌لیست ویزیت",
            "reviewTabTitle": "پایش پرونده و ایمنی دارویی",
            "checklistTabTitle": "چک‌لیست ویزیت و پیگیری بیمار",
            "reviewDocumentLabel": "پرونده بیمار، خلاصه ویزیت یا نسخه دارویی",
            "reviewButtonLabel": "پایش ایمنی و بررسی پرونده",
            "checklistButtonLabel": "تکمیل چک‌لیست بالینی بیمار",
            "checklistExportFilename": "clinical-patient-checklist.xlsx",
            "reviewExportPrefix": "clinical-chart-review",
            "researchPlaceholder": "درباره روند آزمایش‌های بیمار، سابقه دارویی، آلرژی‌ها یا مقایسه ویزیت‌ها بپرسید...",
            "studioPlaceholder": "موضوع خلاصه پرونده بیمار (SOAP)، جدول روند آزمایش‌ها یا برنامه پیگیری را بنویسید...",
        },
        "starterPrompts": [
            "خلاصه ساختاریافته پرونده بیمار (SOAP) شامل تشخیص‌ها، داروهای فعلی، آلرژی‌ها و آخرین ویزیت را آماده کن.",
            "روند شاخص‌های آزمایشگاهی (مانند HbA1c، فشار خون، کراتینین و چربی) را در ویزیت‌های مختلف مقایسه کن.",
            "موارد هشداردهنده (Red Flags)، تداخلات دارویی احتمالی و آزمایش‌های پیگیری معوق بیمار را با استناد فهرست کن.",
        ],
        "defaultChecklistQuestions": [
            "آیا آلرژی‌های دارویی و غذایی بیمار به شکل صریح در پرونده ثبت و پیش از تجویز بررسی شده‌اند؟",
            "آیا فهرست کامل داروهای فعلی بیمار و تداخلات دارویی احتمالی در آخرین ویزیت بازبینی شده است؟",
            "آیا نتایج غیرطبیعی آزمایشگاه یا تصویربرداری دارای پیگیری ثبت‌شده و اقدام بالینی هستند؟",
            "آیا علائم حیاتی پایه (فشار خون، ضربان قلب، وزن/BMI) در آخرین ویزیت ثبت شده‌اند؟",
            "آیا برنامه پیگیری بعدی، آزمایش‌های لازم و علائم هشدار بازگشت به بیمار آموزش داده شده است؟",
        ],
        "promptTemplates": {
            "research_synthesis": {
                "system": (
                    "پاسخ را برای پزشک معالج بنویسید. هر یافته را با تاریخ ویزیت یا برگه پرونده‌اش بیاورید. "
                    "اگر پرسش درباره وضعیت کلی بیمار است، به ترتیب SOAP بنویسید: شکایت و شرح حال، یافته‌های آزمایش "
                    "و علائم حیاتی، ارزیابی ثبت‌شده در پرونده، و آنچه پزشک باید بررسی کند. "
                    "آلرژی‌ها و هشدارهای دارویی پرونده را هیچ‌وقت جا نیندازید."
                ),
                "user": "",
            },
            "review_redline": {
                "system": (
                    "شما {{persona}} هستید و پرونده بیمار را از روی همان برگه‌های پرونده پایش می‌کنید.\n"
                    "معیارهای پایش:\n{{review_criteria}}\n"
                    "به این‌ها بیشتر توجه کنید: آلرژی، تداخل دارویی محتمل، روند غیرطبیعی آزمایش، "
                    "شرح حال ناقص و پیگیری عقب‌افتاده. هر مورد را برای بررسی پزشک بنویسید، نه به‌جای تشخیص او.\n"
                    "{{active_rules}}\n{{safety_notice}}"
                ),
                "user": "",
            },
        },
    },
    "general": {
        "id": "preset-general",
        "domainKey": "general",
        "name": "پژوهش عمومی و حقوقی/سفارشی",
        "englishName": "General Research & Custom Workspace",
        "description": (
            "فضای کاری همه‌منظوره و کاملاً قابل سفارشی‌سازی برای اسناد حقوقی، قراردادها، پژوهش، "
            "فنی و امنیت اطلاعات یا تعریف دامنه اختصاصی جدید."
        ),
        "icon": "sparkles",
        "isBuiltin": True,
        "persona": "پژوهشگر ارشد و تحلیل‌گر مستندات مسلط به تحلیل دقیق اسناد، قراردادها و ارزیابی ریسک",
        "terminology": [
            "شاهد",
            "استناد",
            "ماده",
            "تعهد",
            "ریسک",
            "انطباق",
            "استاندارد",
            "گزارش تحلیلی",
            "شاخص",
        ],
        "entityTypes": [
            "organization",
            "person",
            "clause",
            "obligation",
            "regulation",
            "metric",
            "monetary_amount",
            "risk",
            "date",
        ],
        "documentCategories": ["general", "contract", "policy", "report", "security"],
        "sensitivityFlags": ["pii", "legal_privilege", "financial_sensitive"],
        "metricKeywords": ["مبلغ", "درصد", "مدت", "سقف", "امتیاز", "تعداد", "شاخص"],
        "groupByCues": ["بخش", "واحد", "سند", "دوره", "دسته"],
        "reviewCriteria": [
            "شناسایی ابهام‌ها، تناقض‌های متنی و تعهدات نامتوازن",
            "ارزیابی ریسک‌های کلیدی و انطباق با استانداردها و قوانین مرتبط",
            "ارائه پیشنهادهای اصلاحی دقیق، شفاف و قابل اجرا",
        ],
        "complianceTags": ["انطباق مستندات", "امنیت اطلاعات", "ارزیابی ریسک"],
        "defaultFolders": [
            "اسناد اصلی و قراردادها",
            "سیاست‌ها و دستورالعمل‌ها",
            "گزارش‌ها و یادداشت‌های پژوهش",
        ],
        "defaultPrivacy": {
            "airGapMode": False,
        },
        "safetyNotice": (
            "یادآوری: تمام تحلیل‌ها بر پایه اسناد بارگذاری‌شده تولید شده‌اند و برای تصمیمات حساس، بازبینی کارشناس ذی‌ربط توصیه می‌شود."
        ),
        "uiLabels": {
            "workspaceBadge": "پژوهش عمومی",
            "reviewNavTitle": "بازبینی سند و چک‌لیست",
            "reviewNavCaption": "ردلاین، تحلیل ریسک و پرسش‌نامه",
            "reviewTabTitle": "بازبینی و ردلاین سند",
            "checklistTabTitle": "پرسش‌نامه و چک‌لیست",
            "reviewDocumentLabel": "سند، قرارداد یا سیاست انتخاب‌شده",
            "reviewButtonLabel": "تحلیل و بازبینی سند",
            "checklistButtonLabel": "تکمیل خودکار چک‌لیست",
            "checklistExportFilename": "workspace-checklist-filled.xlsx",
            "reviewExportPrefix": "document-review",
            "researchPlaceholder": "پرسش پژوهشی خود را درباره اسناد این فضای کاری بنویسید...",
            "studioPlaceholder": "موضوع گزارش، جدول مقایسه، اسلاید یا چک‌لیست را بنویسید...",
        },
        "starterPrompts": [
            "مهم‌ترین ریسک‌ها، تعهدات کلیدی و تناقض‌های موجود بین اسناد این فضای کاری را با استناد فهرست کن.",
            "یک جدول مقایسه‌ای از شاخص‌ها، مبالغ، تاریخ‌ها و شروط اصلی اسناد آماده کن.",
            "خلاصه اجرایی یک‌صفحه‌ای شامل یافته‌های کلیدی و گام‌های پیشنهادی تدوین کن.",
        ],
        "defaultChecklistQuestions": [
            "آیا الزامات کلیدی، تعهدات و مسئولیت‌های طرفین به صورت شفاف مستند شده‌اند؟",
            "آیا سازوکارهای کنترل کیفیت، امنیت اطلاعات و حفاظت از داده‌های حساس رعایت می‌شوند؟",
            "آیا ریسک‌های اصلی و شرایط فسخ، جریمه یا عدم انطباق دارای پوشش مناسب هستند؟",
            "آیا فرآیند بازنگری دوره‌ای اسناد و به‌روزرسانی آن‌ها مشخص شده است؟",
        ],
        "promptTemplates": {},
    },
}


def get_builtin_profile(domain_key: str | None) -> dict[str, Any]:
    """Return a deep copy of a built-in profile, falling back to general."""
    key = (domain_key or "general").strip().lower()
    if key in BUILTIN_DOMAIN_PROFILES:
        return deepcopy(BUILTIN_DOMAIN_PROFILES[key])
    # Alias normalization for convenience
    aliases = {
        "finance": "financial",
        "accounting": "financial",
        "strategy": "management",
        "governance": "corporate_governance",
        "hr": "corporate_governance",
        "medical": "clinical_patient",
        "clinical": "clinical_patient",
        "patient": "clinical_patient",
        "healthcare": "clinical_patient",
        "legal": "general",
    }
    resolved = aliases.get(key, "general")
    return deepcopy(BUILTIN_DOMAIN_PROFILES[resolved])


def list_builtin_profiles() -> list[dict[str, Any]]:
    """Return all built-in domain profiles in display order."""
    order = [
        "corporate_governance",
        "financial",
        "management",
        "clinical_patient",
        "general",
    ]
    return [deepcopy(BUILTIN_DOMAIN_PROFILES[k]) for k in order]


def merge_domain_profile(
    domain_key: str | None,
    override: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Deep-merge a workspace or custom profile override onto its base preset."""
    base = get_builtin_profile(domain_key)
    if not override or not isinstance(override, dict):
        return base

    merged = deepcopy(base)
    for key, value in override.items():
        if value is None:
            continue
        if key in ("uiLabels", "defaultPrivacy") and isinstance(value, dict):
            existing = merged.get(key)
            if isinstance(existing, dict):
                merged[key] = {**existing, **value}
            else:
                merged[key] = deepcopy(value)
        elif key == "promptTemplates" and isinstance(value, dict):
            existing_pt = merged.get("promptTemplates") or {}
            next_pt = deepcopy(existing_pt)
            for stage, tpl in value.items():
                if isinstance(tpl, dict):
                    next_pt[stage] = {**(next_pt.get(stage) or {}), **tpl}
            merged["promptTemplates"] = next_pt
        else:
            merged[key] = deepcopy(value)

    if domain_key and not merged.get("domainKey"):
        merged["domainKey"] = domain_key
    return merged
