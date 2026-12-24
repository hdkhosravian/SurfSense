"""Check the markdown under docs/ and at the repository root: relative links and
their anchors resolve, and tables keep their shape.

Run: python scripts/check_docs.py
It always checks every file, because deleting or renaming one breaks links in
docs nobody touched. Exit code is 1 when anything is wrong.
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINK = re.compile(r"\[[^\]]*\]\(((?:[^()\\\s]|\\.|\([^)]*\))+)\)")
EXTERNAL = ("http://", "https://", "mailto:")


def doc_files() -> list[Path]:
    paths = [*ROOT.glob("*.md"), *(ROOT / "docs").rglob("*.md")]
    return sorted(paths)


def prose(path: Path) -> list[tuple[int, str]]:
    """Numbered lines outside code fences."""
    lines = []
    fence = ""
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        ticks = re.match(r"\s*(`{3,})", line)
        if ticks and not fence:
            fence = ticks[1]
        elif ticks and len(ticks[1]) >= len(fence):
            # A longer fence may hold a shorter one, so only one of the same length ends it.
            fence = ""
        elif not fence:
            lines.append((number, line))
    return lines


def anchors(path: Path) -> set[str]:
    """The heading ids GitHub generates."""
    headings = [line.lstrip("#") for _, line in prose(path) if re.match(r"#+ ", line)]
    text = [re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", h).strip().lower() for h in headings]
    return {re.sub(r"[^\w\- ]", "", t).replace(" ", "-") for t in text}


def check_links(path: Path) -> list[str]:
    problems = []
    for number, line in prose(path):
        for target in LINK.findall(line):
            if target.startswith(EXTERNAL):
                continue
            file, _, anchor = re.sub(r"\\(.)", r"\1", target).partition("#")
            found = (path.parent / file).resolve() if file else path
            missing = not found.exists()
            if missing or (anchor and found.suffix == ".md" and anchor not in anchors(found)):
                problems.append(f"{path.relative_to(ROOT)}:{number} dead link -> {target}")
    return problems


def check_tables(path: Path) -> list[str]:
    """Every row of a table needs the header's column count."""
    problems = []
    width: int | None = None
    for number, line in prose(path):
        row = line.strip()
        if not (row.startswith("|") and row.endswith("|")):
            width = None
            continue
        # Split on unescaped pipes only: `\|` is a literal pipe in a cell.
        cells = len(re.split(r"(?<!\\)\|", row)) - 2
        width = width or cells
        if cells != width:
            where = f"{path.relative_to(ROOT)}:{number}"
            problems.append(f"{where} table row has {cells} cells, header had {width}")
    return problems


def main() -> int:
    files = doc_files()
    problems = [p for f in files for p in check_links(f) + check_tables(f)]
    print(*problems, f"checked {len(files)} doc files, {len(problems)} problems", sep="\n")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
