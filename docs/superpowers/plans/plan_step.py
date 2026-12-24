"""Carry out the plans in this folder without typing their code again.

python3 docs/superpowers/plans/plan_step.py list 2         the tasks of plan 2
python3 docs/superpowers/plans/plan_step.py show 2 3       the text of task 3, without its code
python3 docs/superpowers/plans/plan_step.py write 2 3 1    write the files of step 1 of task 3
python3 docs/superpowers/plans/plan_step.py check 2 3      are all files of task 3 as the plan wants them?
python3 docs/superpowers/plans/plan_step.py commit 2 3     commit the files of task 3, and nothing else
python3 docs/superpowers/plans/plan_step.py status         which tasks of all plans are committed, and what is missing?
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
BLOCK = re.compile(r"^\*\*(New file|Change|Delete)\*\* `([^`]+)`\n(?:\n(`{3,})\w*\n(.*?)^\3$\n?)?", re.M | re.S)


def git(*command: str, given: str | None = None) -> subprocess.CompletedProcess[str]:
    return subprocess.run(["git", *command], cwd=ROOT, input=given, capture_output=True, text=True, encoding="utf-8")


def split(text: str, heading: str) -> dict[int, str]:
    """The parts of a text that start with `heading` and a number. A heading inside a code block does not count."""
    parts: dict[int, str] = {}
    number, fence = 0, ""
    for line in text.splitlines(keepends=True):
        ticks = re.match(r"`{3,}", line)
        if ticks and not fence:
            fence = ticks[0]
        elif fence and line.rstrip("\n") == fence:
            fence = ""
        elif not fence and (start := re.match(heading + r"(\d+)", line)):
            number = int(start[1])
        elif not fence and line.startswith("## "):
            number = 0
        parts[number] = parts.get(number, "") + line
    return parts


def tasks_of(plan: str) -> dict[int, str]:
    [path] = HERE.glob(f"*-exact-answers-{plan}-*.md")
    parts = split(path.read_text(encoding="utf-8"), r"### Task ")
    return {number: text for number, text in parts.items() if number}


def write(text: str) -> None:
    left = False
    for kind, name, _, body in BLOCK.findall(text):
        path = ROOT / name
        if kind == "New file":
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(body, encoding="utf-8")
        elif kind == "Delete":
            path.unlink(missing_ok=True)
        elif git("apply", "-R", "--check", given=body).returncode == 0:
            print(f"already done: {name}")
            continue
        elif git("apply", given=body).returncode:
            # Make the parts that fit. Git leaves the others in a file next to the changed one.
            git("apply", "--reject", given=body)
            rest = path.with_name(path.name + ".rej")
            print(f"\n{name}: these parts of the change do not fit and were not made.\n")
            print(rest.read_text(encoding="utf-8") if rest.exists() else body)
            rest.unlink(missing_ok=True)
            left = True
            continue
        print(f"{kind.lower()}: {name}")
    if left:
        sys.exit("Everything else of this step is written. Make the parts above by hand; see 00-read-first.md.")


def differences(text: str) -> list[str]:
    """Files that are not as the task leaves them. A change names the hash of the file that it leads to."""
    return [line for kind, name, _, body in BLOCK.findall(text) for line in differences_of(kind, name, body)]


def differences_of(kind: str, name: str, body: str) -> list[str]:
    path = ROOT / name
    if kind == "Delete" or not path.exists():
        right = kind == "Delete" and not path.exists()
    elif kind == "New file":
        right = path.read_text(encoding="utf-8") == body
    else:
        wanted = re.search(r"^index \w+\.\.(\w+)", body, re.M)
        right = wanted is not None and git("hash-object", name).stdout.startswith(wanted[1])
    if right:
        return []
    return [name + (new_lines(path, body) if kind == "Change" and path.exists() else "")]


def new_lines(path: Path, body: str) -> str:
    """Someone who made a part by hand sees whether anything of the plan was forgotten."""
    there = set(path.read_text(encoding="utf-8").splitlines())
    added = [line[1:] for line in body.splitlines() if line.startswith("+") and not line.startswith("+++ ")]
    missing = [line for line in added if line not in there]
    return f"\n  not in it: {missing[0].strip()} ({len(missing)} lines)" if missing else " (it has every new line of the plan)"


def message_of(text: str) -> str:
    return re.search(r"^Message: `(.+)`$", text, re.M)[1]


def status() -> None:
    """What the commits say, not what somebody remembers. Fails while anything is open."""
    subjects = set(git("log", "--format=%s").stdout.splitlines())
    last: dict[str, tuple[str, str, str, str]] = {}
    still_open = []
    for plan in "12345":
        tasks = tasks_of(plan)
        missing = [number for number, text in tasks.items() if message_of(text) not in subjects]
        still_open += [f"{plan} {number}" for number in missing]
        print(f"plan {plan}: {len(tasks) - len(missing)} of {len(tasks)} tasks committed")
        for number, text in tasks.items():
            if number not in missing:
                # A later task changes files of an earlier one, so only the last word on a file counts.
                last |= {name: (f"{plan} {number}", kind, name, body) for kind, name, _, body in BLOCK.findall(text)}
    wrong = [f"{task}: {line}" for task, kind, name, body in last.values() for line in differences_of(kind, name, body)]
    print(*(f"differs from task {line}" for line in wrong), sep="\n", end="\n" if wrong else "")
    dirty = git("status", "--short").stdout
    print(f"not committed:\n{dirty}" if dirty else "nothing is left uncommitted")
    print(f"next: task {still_open[0]}, open: {len(still_open)}" if still_open else "all tasks are committed")
    sys.exit(1 if still_open or wrong or dirty else 0)


def main(command: str, plan: str = "1", task: str = "0", step: str = "0") -> None:
    if command == "status":
        return status()
    tasks = tasks_of(plan)
    if command == "list":
        print(*(text.splitlines()[0].removeprefix("### ") for text in tasks.values()), sep="\n")
        return
    text = tasks[int(task)]
    if command == "show":
        print(BLOCK.sub(lambda block: f"**{block[1]}** `{block[2]}`\n", text))
    elif command == "write":
        write(split(text, r"- \[[ x]\] \*\*Step ")[int(step)])
    elif command == "check":
        wrong = differences(text)
        print(*(f"differs: {name}" for name in wrong), sep="\n")
        sys.exit(1 if wrong else print("all files are as the plan wants them"))
    elif command == "commit":
        names = sorted({name for _, name, _, _ in BLOCK.findall(text)})
        git("add", "--", *names)
        done = git("commit", "-m", message_of(text), "--", *names)
        print(done.stdout + done.stderr)
        sys.exit(done.returncode)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(*sys.argv[1:]) if len(sys.argv) > 2 or sys.argv[1:] == ["status"] else sys.exit(__doc__)
