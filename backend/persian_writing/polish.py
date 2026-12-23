"""Fix the spelling habits of models in Persian text: Arabic letters, missing half-spaces, Latin punctuation.

Only changes that cannot alter the meaning. The fixes follow `fix_safe` of the persian-writing project
(https://github.com/ali2000hos/persian-writing, MIT; see LICENSE-persian-writing.txt). Never use this on the
text of a stored document: that text must stay as its author wrote it.
"""

from __future__ import annotations

import re
from typing import Any

_ZWNJ = "\u200c"
_LETTER = "[\u0621-\u063a\u0641-\u064a\u067e\u0686\u0698\u06a9\u06af\u06cc]"
_PERSIAN = "\u0600-\u06ff\u200c"
# Code, formulas and addresses have their own spelling.
_KEPT = re.compile(r"```.*?```|`[^`\n]+`|\$\$.*?\$\$|\$[^$\n]+\$|https?://\S+|www\.\S+", re.DOTALL)
_ARABIC = str.maketrans("يكى٠١٢٣٤٥٦٧٨٩", "یکی۰۱۲۳۴۵۶۷۸۹")
_VERB_PREFIX = re.compile(rf"\b(ن?می)[ \t]+({_LETTER}{{2,}})")
# «می» is also the month of May and «نمی» is dampness; before these words neither is a verb prefix.
_AFTER_MAY = frozenset("میلادی سال ماه امسال در از به تا که را با برای این آن هر".split())
_BEFORE_MAY = re.compile(r"(?:\bماه|[0-9۰-۹])[ \t]+$")
_PLURAL = re.compile(rf"({_LETTER}) (ها(?:ی|یی)?)(?![{_PERSIAN}])")
# Not before an Arabic name: «ام القری» is "mother of towns", not "my".
_ENCLITIC = re.compile(rf"\b({_LETTER}+ه) (ام|ات|اش|ای|اید|اند)\b(?![ \t]+ال)")
_NOT_ENCLITIC_HOSTS = frozenset({"به", "که", "چه", "نه", "سه", "آنچه", "اینکه"})
_TANVIN = {
    "لطفا": "لطفاً", "حتما": "حتماً", "واقعا": "واقعاً", "اصلا": "اصلاً", "کاملا": "کاملاً", "مثلا": "مثلاً",
    "معمولا": "معمولاً", "تقریبا": "تقریباً", "دقیقا": "دقیقاً", "فعلا": "فعلاً", "قطعا": "قطعاً",
    "احتمالا": "احتمالاً", "مخصوصا": "مخصوصاً", "اساسا": "اساساً", "عملا": "عملاً",
}
_TANVIN_RE = re.compile(rf"(?<![{_PERSIAN}])({'|'.join(_TANVIN)})(?![{_PERSIAN}\u064b-\u0652])")


def _join_verb(match: re.Match[str]) -> str:
    prefix, stem = match[1], match[2]
    before = match.string[max(0, match.start() - 12) : match.start()]
    if stem in _AFTER_MAY or (prefix == "می" and _BEFORE_MAY.search(before)):
        return match[0]
    return prefix + _ZWNJ + stem


def _fix(text: str) -> str:
    text = text.translate(_ARABIC)
    text = _VERB_PREFIX.sub(_join_verb, text)
    text = _PLURAL.sub(rf"\1{_ZWNJ}\2", text)
    text = _ENCLITIC.sub(lambda m: m[0] if m[1] in _NOT_ENCLITIC_HOSTS else m[1] + _ZWNJ + m[2], text)
    text = re.sub(rf"(?<={_LETTER})[ \t]*\?", "؟", text)
    text = re.sub(rf"(?<={_LETTER})[ \t]*,[ \t]*(?={_LETTER})", "، ", text)
    text = re.sub(rf"(?<={_LETTER})[ \t]*;[ \t]*(?={_LETTER})", "؛ ", text)
    # The space must belong to a word: «| ؟ |» in a table and «- !» in a list are structure.
    text = re.sub(r"(?<=[\w)\]»])[ \t]+([،؛؟])", r"\1", text)
    text = re.sub(rf"([،؛])(?={_LETTER})", r"\1 ", text)
    text = re.sub(r"(?<=\S)  +(?=\S)", " ", text)
    return _TANVIN_RE.sub(lambda m: _TANVIN[m[1]], text)


def polish(text: str) -> str:
    """Return the text with Persian spelling fixed. Text without Persian letters comes back unchanged."""
    if not text or not re.search(_LETTER, text):
        return text
    parts: list[str] = []
    last = 0
    for kept in _KEPT.finditer(text):
        parts += [_fix(text[last : kept.start()]), kept.group()]
        last = kept.end()
    return "".join([*parts, _fix(text[last:])])


def polish_values(value: Any, *, keep: tuple[str, ...] = ()) -> Any:
    """Polish every text in a model's JSON reply, except under the keys that quote a document word for word."""
    if isinstance(value, str):
        return polish(value)
    if isinstance(value, list):
        return [polish_values(item, keep=keep) for item in value]
    if isinstance(value, dict):
        return {key: item if key in keep else polish_values(item, keep=keep) for key, item in value.items()}
    return value
