# Development

You need Node.js 22 or later (the image uses 26), Python 3.12 or later (the image uses 3.14) with [uv](https://docs.astral.sh/uv/), and Docker for the full stack.

## Run it

Interface only, with sample data:

```bash
npm install
npm run dev
```

Everything:

```bash
cp .env.example .env    # fill in the required values
docker compose up -d --build
```

The backend container does not publish a port, so to run `npm run dev` against it, publish port 8000 in a Compose override file and set `LENZ_BACKEND_URL=http://localhost:8000`.

## Test

```bash
# Frontend libraries
npx tsx --test $(git ls-files 'lib/*.test.ts')

# Types and build
npx tsc --noEmit
npm run build

# Backend
cd backend && uv sync
uv run pytest
```

Two tests keep the interface and the API together. `backend/tests/test_interface_fields.py` compares the accepted request fields with `lib/api-fields.json`, and `lib/api-contract.test.ts` checks every `v2Client` call against that file. After you change a request body, refresh the file:

```bash
cd backend && UPDATE_API_FIELDS=1 uv run pytest tests/test_interface_fields.py
```

`tests/test_end_to_end.py` uploads a contract and asks questions about it on real Postgres and Qdrant, with a small stand-in for the model. It is skipped unless `LENZ_E2E=1` is set. Point `DATABASE_URL`, `WORKER_DATABASE_URL`, `QDRANT_URL` and `QDRANT_API_KEY` at throwaway servers, and run `alembic -c db/alembic.ini upgrade head` first. GitHub Actions runs it on every pull request (`.github/workflows/tests.yml`).

`tests/test_retrieval_quality.py` runs under the same switch. It indexes twenty Persian documents and checks which passage research cites for sixty questions: exact wording, paraphrase, Arabic letters, spoken Persian, table cells, twelve near-identical monthly reports, questions without an answer, and an amendment. Without a model it checks keyword search. To measure an embedding model and a reranker, set `LENZ_EVAL_EMBEDDING_URL`, `LENZ_EVAL_EMBEDDING_MODEL`, `LENZ_EVAL_EMBEDDING_DIMENSIONS`, `LENZ_EVAL_RERANKER_URL` and `LENZ_EVAL_RERANKER_MODEL`, and run it with `-s` to see the table. Run it before and after any change to splitting, scoring or the refusal check; the numbers of the last run are in [research](research.md#measured-quality).

`npm run dev` writes to `.next-dev/` and `npm run build` writes to `.next/`. Git ignores both. If a build or `tsc` reports errors inside `.next-dev/`, delete that folder: it can mention routes that no longer exist.

## Where to put things

- One folder per feature in `backend/`, with its own `router.py`. Add the router to `server/v2_api.py`.
- One responsibility per file. A new responsibility gets a new file.
- No `utils`, `helpers` or `common` folders.
- Comments say why, in a line or two.

## Adding an API route

1. Write the request body as an `ApiModel`. It accepts camelCase and snake_case, and rejects unknown fields.
2. Depend on `require_user`, and open the database with `tenant_session`.
3. Check workspace access with the helpers in `access_control/`.
4. Wrap document text with `wrap_untrusted_block` before it goes into a prompt.
5. Add the call to `lib/v2-client.ts` and to the preview runtime.
6. Add it to [API](api.md).

## Things that come in pairs

| Change | Also change |
|---|---|
| `backend/domain_profiles/presets.py` | `lib/domain-profiles/presets.ts` |
| `backend/workspaces/policy.py` | `lib/directory-tree.ts` |
| `backend/access_control/` rules | `lib/access-control/permission-resolver.ts` |
| An API response | `lib/v2-preview-runtime/` |
