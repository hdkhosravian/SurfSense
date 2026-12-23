# Getting started

This page takes you from a fresh checkout to a first answer with citations. To look at the interface without a backend, use [preview mode](#preview-mode-without-a-backend).

## What you need

- Docker with Docker Compose.
- A model server, such as [Ollama](https://ollama.com) on the same machine, or a Gemini API key. Without a model the app still searches, but it answers with excerpts only.

## 1. Set the secrets

```bash
cp .env.example .env
```

Fill in these six values. Compose stops with an error if one is empty.

- `POSTGRES_ADMIN_PASSWORD`
- `POSTGRES_APP_PASSWORD`
- `POSTGRES_WORKER_PASSWORD`
- `QDRANT_API_KEY`
- `REDIS_PASSWORD`
- `AUTH_TOKEN_SECRET` (at least 32 characters)

Generate each one with:

```bash
openssl rand -hex 32
```

Use hexadecimal values as shown. The passwords are placed inside connection URLs, where characters such as `@`, `/` or `#` would break them.

## 2. Point at a local model (optional)

For Ollama on the same machine with Docker Desktop, add this to `.env`:

```bash
OPENAI_COMPATIBLE_BASE_URL=http://host.docker.internal:11434/v1
```

This does two things. It allows the server to call that host, and it gives the server a default address. You still choose the model name in the app (step 5).

On Linux, `host.docker.internal` does not resolve by default, and `docker-compose.yml` does not add it. Add it to the `backend` and `worker` services, or use an address that the containers can reach. A private network address also needs `ALLOW_PRIVATE_NETWORK_ENDPOINTS=true`.

## 3. Start the stack

```bash
docker compose up -d --build
docker compose ps
```

Wait until the services are healthy. The backend applies database migrations when it starts. Only the frontend publishes a port: `3000`, or the value of `FRONTEND_PORT`.

## 4. Create the first account

Open `http://localhost:3000`. The first screen creates the administrator account. **Do this right away**: whoever reaches a new installation first can create that account.

A password has 8 to 128 characters, with at least one letter and one digit.

Self-registration is off by default. There is no screen for creating other users, so to add people set `ALLOW_SELF_REGISTRATION=true`, run `docker compose up -d`, and let them register.

`AUTH_COOKIE_SECURE` is `true` by default. If you are signed out after each page reload over plain HTTP, set it to `false`, or serve the app over HTTPS.

## 5. Connect the answer model

Open **تنظیمات و امنیت**, then the tab **مدل‌ها و اتصال‌ها**. The settings screen does the whole job. You do not need the API.

1. Press **افزودن اتصال**. Give a name, choose the server type and enter the address. For Ollama: `http://host.docker.internal:11434`. For another OpenAI-compatible server, include `/v1`.
2. Press **آزمایش**. A successful test reports how many models the server has and suggests their names in step 3.
3. Under **مدل پاسخ**, choose the connection, enter the model name and press **ذخیره مدل پاسخ**.

If you skipped step 2 and the server says the host is not allowed, open the tab **امنیت و شبکه** and add the host.

The screen stores no API keys. Keys for model servers are environment variables, listed in [Configuration](reference/configuration.md). A key is sent only to the address that the operator configured for it.

### Using Gemini instead

1. Put `GEMINI_API_KEY` in `.env` and run `docker compose up -d`.
2. Turn off offline mode for the workspace. The switch is at the top of the settings page. While it is on, no outside model is called.
3. Under **مدل پاسخ**, choose **Gemini**, enter the model name and save.

### Search by meaning (recommended)

Until you choose an embedding model, search matches words only. In the tab **موتور فارسی**, create a search index: choose the server type, enter the address (for Ollama, `http://host.docker.internal:11434/v1`) and an embedding model such as `bge-m3`. Test the model, which also sets the vector size, then build the index. Existing documents are indexed again in the background.

The other model roles (helper, vision, reranking) are optional and are set on the models tab.

## 6. Get the first cited answer

1. Create a workspace and choose its domain.
2. Open **کتابخانه اسناد** and upload a PDF or Word file, or write a note.
3. Wait until the document is ready.
4. Open **میز پژوهش** and ask a question that the document answers.
5. Click a citation number to read the passage behind it.

If the app refuses to answer, check that the document is ready and in scope. Without an embedding model, use words that appear in the document.

## Preview mode without a backend

When `LENZ_BACKEND_URL` is empty, the Next.js server answers the API itself with sample data. Use it to try the interface or to work on the frontend. It needs Node.js 22 or later.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000` and create an account. Sample workspaces and a sample global library appear.

| In preview mode | Behaviour |
|---|---|
| Models | None is called. Answers are quotes from the sample documents |
| Files | Only the text is kept. No PDF is produced by transforms |
| MCP, connection tests | Refused |
| Data | Saved in `/tmp/lenz-v2-preview-state.json`, or the path in `LENZ_PREVIEW_STATE_FILE`. Delete the file to start over |

The development server listens on all network interfaces. Do not put real documents into preview mode.

## Next steps

- [What the product does](product.md)
- [Operations](guides/operations.md) before you rely on an installation
- [Limitations](limitations.md)
