# Development

You need Node.js 22 or later, Python 3.12 with [uv](https://docs.astral.sh/uv/), and Docker for the full stack.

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
uv run pytest auth security_guard db rag_core workspaces ingestion research tests
uv run pytest tests_pure_unit.py tests_rag_v2.py tests_audit_remediation.py
```

Plain `uv run pytest` also collects the inherited `license`, `mailer` and `plugins` tests, and leaves out `backend/tests/` and the `tests_*.py` files. Name those yourself, as above.

`npm run dev` writes to `.next-dev/` and `npm run build` writes to `.next/`. Git ignores both. If a build or `tsc` reports errors inside `.next-dev/`, delete that folder: it can mention routes that no longer exist.

Some tests and type checks already fail. When you compare results, compare with the commit you started from.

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
