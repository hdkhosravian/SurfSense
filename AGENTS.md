# AGENTS.md

Edit this file, not `CLAUDE.md`, which is a symlink to it. A closer `AGENTS.md` wins over this one.

## What this is

Lenz Research: a Persian, right-to-left research workspace. Next.js at the root (`app/`, `components/`, `lib/`), FastAPI in `backend/`.

Start at [docs/README.md](docs/README.md). Read the page for a feature before you change it, and update that page in the same change. If you fix something in [known gaps](docs/known-gaps.md), delete its entry.

`lenz_local/`, `www/`, `docker/`, `plans/`, `backend/license/`, `backend/mailer/` and `backend/plugins/` are [inherited](docs/inherited-code.md) and not part of the product. Leave them alone unless the task names them.

## Commands

```bash
npm run dev                                       # interface with sample data
docker compose up -d --build                      # everything
npx tsx --test $(git ls-files 'lib/*.test.ts')    # frontend tests
npx tsc --noEmit
cd backend && uv run pytest <folder>              # backend tests
python scripts/check_docs.py                      # after editing docs/
```

[Development](docs/development.md) lists the backend test folders and the files that must change together.

## Rules for new code

- One folder per feature, one responsibility per file. No `utils`, `helpers`, `common`, `controllers/` or `services/`.
- Comments and docstrings say why, in a line or two.
- New behaviour starts with a failing test.
- Do not reorganise existing code unless that is the task.
- Write interface text in Persian and use logical CSS properties.
- Open the database only through `tenant_session` or `worker_session`.
- Wrap document text with `wrap_untrusted_block` before it goes into a prompt.
- Check every outbound address with `validate_safe_http_url`.
- Never normalise stored document text.

## Git

- Do not commit, push or open a pull request unless asked.
- Commit messages follow Conventional Commits.
- Never commit `.env`, secrets or real documents, or put credentials in logs and examples.

## Skills

Skills live in `.agents/skills/`; `.claude/skills` is a symlink to it. `tdd`, `codebase-design` and `fastapi` apply to the product. `frontend-workflow`, `shadcn` and `translate` were written for the inherited apps, so check their paths first.
