# Development

## Set up

| Part | Needs | Install |
|---|---|---|
| Frontend (repository root) | Node.js 22 or later; CI uses 26 | `npm ci` |
| Backend (`backend/`) | [uv](https://docs.astral.sh/uv/), Python 3.12 or later; CI and the image use 3.14 | `cd backend && uv sync` |
| Commit hooks | [pre-commit](https://pre-commit.com) | `pre-commit install --hook-type pre-commit --hook-type commit-msg` |

## Run

```bash
npm run dev                     # interface with sample data, no backend
docker compose up -d --build    # everything
```

Preview mode is described in [Getting started](../getting-started.md#preview-mode-without-a-backend). Compose publishes only the frontend port, so a local `npm run dev` cannot reach the Compose backend. To run the backend outside Docker, start your own PostgreSQL, Qdrant and Redis, set the variables from [Configuration](../reference/configuration.md), run the migrations and set `LENZ_BACKEND_URL`:

```bash
cd backend
uv run alembic -c db/alembic.ini upgrade head
uv run python -m server     # API on port 8000
uv run python -m worker     # background jobs
```

The database roles come from [postgres_init.sh](../../backend/db/postgres_init.sh).

## Check your change

| Command | Checks |
|---|---|
| `npx tsx --test $(git ls-files 'lib/*.test.ts')` | Frontend tests |
| `npx tsc --noEmit` | Types |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `cd backend && uv run pytest <folder>` | Backend tests of one folder |
| `cd backend && uv run ruff check --select F .` | The lint rule that CI enforces |
| `python scripts/check_docs.py` | Links and tables in the documentation |

[ruff.toml](../../backend/ruff.toml) selects more rules than CI enforces.

## Backend test folders

Tests of a feature live in its own `tests/` folder. `uv run pytest` with no argument runs the folders listed in [pyproject.toml](../../backend/pyproject.toml).

| Area | Folders |
|---|---|
| Server, sign-in, safety | `server`, `auth`, `security_guard`, `access_control` |
| Storage | `blob_store`, `qdrant_store` |
| Documents | `workspaces`, `ingestion`, `document_register`, `ledger`, `web_import`, `transforms`, `rag_core`, `worker` |
| AI features | `calculation`, `full_review`, `research`, `studio`, `redline`, `questionnaires`, `job_packs`, `mcp_hub`, `persian_writing`, `settings_store` |
| Cross-feature | `tests` |

Most tests need no services. The end-to-end and retrieval-quality tests run only with `LENZ_E2E=1`, against **throwaway** PostgreSQL and Qdrant servers with migrations applied. They use a stand-in model. See the CI workflow for the exact variables.

### Golden questions

Unit tests show that the code does what it should. They do not show that the answers are right for your documents. For that, write a golden file: questions whose answers a person worked out by hand. Each line is one case ([golden.py](../../backend/eval/golden.py)).

```json
{"id": "F1-1", "type": "total", "question": "جمع درآمد عملیاتی سال ۱۴۰۲ چقدر است؟", "values": ["1000000000"]}
{"id": "L1-1", "type": "list", "question": "همه قراردادهای پیش از سال ۱۳۹۵ را فهرست کن", "documents": ["قرارداد الف.pdf"]}
{"id": "S1-1", "type": "refusal", "question": "نرخ ارز سال ۱۴۱۰ چقدر است؟", "refuse": true}
```

- `values` are full amounts in rials, or percentages.
- `documents` are titles as the library shows them. A document that the answer leaves out makes the answer wrong.
- A right answer gives 1 point, "I cannot answer" gives 0, and a wrong answer costs 4 points.

```bash
cd backend
LENZ_TOKEN=<access token> uv run python -m eval.golden cases.jsonl --api http://localhost:8000 --workspace <id>
```

The command asks the model that the workspace uses, so it can cost money. It exits with 1 when any answer is wrong. No wrong answer in 60 questions still allows a true error rate of up to 5%; showing less than 1% takes 300 questions. Keep golden files with real documents outside the repository.

## Continuous integration

| Workflow | Runs on | Jobs |
|---|---|---|
| [tests.yml](../../.github/workflows/tests.yml) | Pull requests to `main` or `dev`, pushes to `main` | Backend: lint, tests, role creation, migrations, end-to-end tests with PostgreSQL, Qdrant and Redis. Interface: tests, types, lint, build |
| [code-quality.yml](../../.github/workflows/code-quality.yml) | Pull requests that are not drafts | File checks and docs check on changed files, secret scan, one quality gate |

The secret scan compares against `.secrets.baseline`.

## Conventions

The full rules are in [AGENTS.md](../../AGENTS.md).

- One folder per feature, one responsibility per file. No `utils`, `helpers`, `common`, `controllers/` or `services/` folders.
- Comments and docstrings say why, in a line or two.
- New behaviour starts with a failing test.
- Do not reorganise existing code unless that is the task.
- Write interface text in Persian and use logical CSS properties (start and end, not left and right).
- Open the database only through `tenant_session` or `worker_session`.
- Wrap document text with `wrap_untrusted_block` before it goes into a prompt.
- Check every outbound address with `validate_safe_http_url`.
- Never normalise stored document text.
- Commit messages follow Conventional Commits.
- Never commit `.env`, secrets or real documents. Use invented data in tests.

## Migrations

The first migration creates the tables from the current `schema.py`, so on an empty database a later migration meets changes that already exist. Write it so that this is harmless, for example with `IF NOT EXISTS`.

## Files that change together

| When you change | Also change | Guard |
|---|---|---|
| A request body in the backend | [lib/api-fields.json](../../lib/api-fields.json): `cd backend && UPDATE_API_FIELDS=1 uv run pytest tests/test_interface_fields.py`, and the calls in [lib/v2-client.ts](../../lib/v2-client.ts) | [test_interface_fields.py](../../backend/tests/test_interface_fields.py), [api-contract.test.ts](../../lib/api-contract.test.ts) |
| Prompts or stages in [presets.py](../../backend/domain_profiles/presets.py) | [stage-prompts.json](../../lib/domain-profiles/stage-prompts.json): `cd backend && UPDATE_STAGE_PROMPTS=1 uv run pytest tests/test_interface_prompts.py` | [test_interface_prompts.py](../../backend/tests/test_interface_prompts.py) |
| Domain profiles or prompt resolution | [lib/domain-profiles/](../../lib/domain-profiles/presets.ts), which mirrors them | Review |
| The behaviour of an API route | The preview runtime in [lib/v2-preview-runtime/](../../lib/v2-preview-runtime/router.ts) | Review |
| [passwords.py](../../backend/auth/passwords.py) | [password-rule.ts](../../lib/password-rule.ts) | Review |
| Folder limits in [policy.py](../../backend/workspaces/policy.py) | [directory-tree.ts](../../lib/directory-tree.ts) | Review |
| [schema.py](../../backend/db/schema.py) | A new migration in `backend/db/migrations/versions/`, with access policies for new tables | End-to-end tests |
| The Qdrant image in [docker-compose.yml](../../docker-compose.yml) | `qdrant-client` in [pyproject.toml](../../backend/pyproject.toml) (within one minor version) and the image in [tests.yml](../../.github/workflows/tests.yml) | Review |
| Behaviour that a documentation page describes | That page | [check_docs.py](../../scripts/check_docs.py) checks links only |
