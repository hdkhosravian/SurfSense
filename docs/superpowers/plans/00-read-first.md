# Read first: how to carry out the plans

These five plans build the design [Exact answers over many documents](../specs/2026-12-23-exact-answers-design.md). They are written so that an agent with little knowledge can carry them out. Every step holds the complete code, the command and the result to expect. You do not need to invent anything.

## The order

| | Plan | Tasks |
|---|---|---|
| 1 | [Golden set and honest refusals](2026-12-23-exact-answers-1-golden-set-and-honest-refusals.md) | 5 |
| 2 | [Ledger](2026-12-23-exact-answers-2-ledger.md) | 16 |
| 3 | [Exact calculation](2026-12-23-exact-answers-3-exact-calculation.md) | 14 |
| 4 | [Dates and versions](2026-12-23-exact-answers-4-dates-and-versions.md) | 11 |
| 5 | [Full review](2026-12-23-exact-answers-5-full-review.md) | 7 |

Do plan 1 first and plan 5 last. Inside a plan, do task 1 first. Never skip a task and never do two at the same time: a later task changes files that an earlier one made.

You may stop after any plan. Each one is useful on its own.

## Before the first task

1. You need Git, Docker, [uv](https://docs.astral.sh/uv/) and Node 22 or newer. Check them:

   ```bash
   git --version && docker info --format '{{.ServerVersion}}' && uv --version && node --version
   ```

   A computer can hold several versions of Node. If this one prints an older version, look with `which -a node` for a newer one and put its folder first in `PATH` for every `npm` and `npx` command.

2. Work from the repository root, and do all five plans on the one branch `exact-answers`. The plans start from commit `a47596e4d`. Commits after it are fine as long as they did not change the same lines or the three lines around them.

   ```bash
   git switch exact-answers || git switch -c exact-answers
   git status --short        # must print nothing
   npm ci
   ```

   The tree must be clean, because `plan_step.py` commits exactly the files of one task.

3. See that everything works before you change anything:

   ```bash
   (cd backend && uv run pytest -q)
   npx tsx --test $(git ls-files 'lib/*.test.ts') && npx tsc --noEmit
   ```

   Both must end without a failure. If not, stop and report it. The plans cannot repair an older problem.

## How to do one task

Each task has the same steps. An example with task 3 of plan 2:

```bash
python3 docs/superpowers/plans/plan_step.py show 2 3       # read the task without its code
python3 docs/superpowers/plans/plan_step.py write 2 3 1    # step 1: write the tests
#   step 2: run the command of the step and see the tests fail
python3 docs/superpowers/plans/plan_step.py write 2 3 3    # step 3: write the code
#   step 4: run the command of the step and see the tests pass
python3 docs/superpowers/plans/plan_step.py check 2 3      # step 5: compare with the plan
python3 docs/superpowers/plans/plan_step.py commit 2 3     #         and commit
```

- **Read "Why" and "Easy to get wrong" before you write.** They tell you what must stay true when you have to adapt something.
- **`plan_step.py write` copies the code of a step into the files.** Use it. Typing 20,000 lines again invites errors. Without the script, copy the blocks by hand: "New file" is the whole file, "Change" is a patch for `git apply`, "Delete" removes the file.
- **See the tests fail first.** A test that passes before the code exists proves nothing. The step names the reason that you should see. Another reason, such as a missing program, means that something else is wrong.
- **Compare the number of passed tests.** "5 passed" where the plan says "9 passed" means that a file is missing.
- **One commit for each task.** Running these plans includes those commits on your branch. Nothing is pushed.
- Tasks without a failing test (documentation, or moving code without a change in behaviour) have three steps: write, check, commit.

`plan_step.py list 2` prints the tasks of plan 2. `plan_step.py status` reads the commits and prints how many tasks of each plan are done, which one is next and which files are not as the plans leave them. Run it when you start, when you come back and after each plan.

## End-to-end tests

Some steps run `e2e.sh`. It starts PostgreSQL and Qdrant in two containers of its own (`lenz-plan-pg`, `lenz-plan-qdrant`), on ports that the app does not use, with a new database for each run. It never touches your database or your documents. No test calls a real model.

When you are done for the day:

```bash
sh docs/superpowers/plans/e2e.sh stop
```

## When something does not fit

| What you see | What to do |
|---|---|
| `do not fit and were not made` from `plan_step.py write` | The file changed since the plan was written. Everything that fits is written; the script prints only the parts that do not. Make those by hand: lines with `-` go, lines with `+` come, the others show the place. Keep what is new in the file. Do not run `write` again for this step. Then run the tests of the step |
| `check` names a file that differs | If you made a part by hand, this stays so for that file in the later tasks too, and it is fine when `check` adds `it has every new line of the plan`. Look at `git diff` to make sure that the lines with `-` are gone, and commit. If you made nothing by hand, write the step again |
| The tests of step 2 pass at once | The code is already there. See `git log`; the task may be done |
| The tests of step 4 fail | Compare the files with `check` first. If they are as the plan wants them, read the first error, not the last. Never change a test to make it pass, and never delete an assertion |
| `Cannot connect to the Docker daemon` | Start Docker. Do not skip end-to-end tests: they are the only proof of the access rules |
| `port is already allocated` | Another program uses 55433, 56335 or 56336. Leave that program alone and change the port in `e2e.sh` in both places |
| An end-to-end test fails, and the output has `go through the queue` or a timeout | The computer was too busy, so the vector store answered too late. Run nothing else, start the servers fresh with `e2e.sh stop`, and run the test again. Only a second failure counts |
| `tests/test_interface_fields.py` fails | A request body changed. Run `UPDATE_API_FIELDS=1 uv run pytest tests/test_interface_fields.py` in `backend/` and compare the result with the plan |
| Two migrations with one number | Someone added a migration meanwhile. Give the one of the plan the next free number and set its `down_revision` to the newest existing one |

If you tried a step three times and it still fails, stop. Write down the task, the command and the first error, and ask a person. Do not go on to the next task.

## Rules that hold in every step

1. Do only what the step says. No extra features, no cleaning up nearby.
2. Never weaken a guardrail to make a test pass. The list is in part 7 of the design.
3. Never call a paid model and never use real documents in a test.
4. Never write a password or key into a file.
5. Never push. A person decides when the branch is merged.

## After the last plan

First make sure that nothing was left out. This must say `all tasks are committed`, and name no file that you did not adapt by hand:

```bash
python3 docs/superpowers/plans/plan_step.py status
```

Then:

1. Start the app with the new version. The migrations `0021` to `0024` run at the start. Make a backup of the database before.
2. Open the tab «شناسنامه». It shows how many documents were indexed before the ledger. Read them again with the button. This calls your model once for each legal document and can cost money.
3. Correct the register of a few documents, and give wordings of your own a meaning.
4. In `docs/README.md`, remove the section "Plans", which says that this is not built yet.
5. Write your own golden file: 60 questions with answers that a person worked out by hand from your documents. [Development](../../guides/development.md) describes the format. Do not rely on the app for decisions before this file gives 0 wrong answers.
