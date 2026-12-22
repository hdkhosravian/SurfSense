# Lenz Research

[فارسی](README.fa.md)

Lenz Research is a private research workspace for Persian and English documents. You put contracts, financial reports, board papers or patient files in a workspace, ask questions, and get answers that cite the passage they came from. When the evidence is too weak, it says so instead of guessing.

The interface is Persian and right to left. You run it on your own machines, and it can work with local models only.

## What it does

| Section | What you do there |
|---|---|
| Research desk (میز پژوهش) | Ask questions over chosen documents and folders. Every answer carries citations and a check of its numbers. |
| Documents (کتابخانه اسناد) | Upload files, organise folders, import web pages, inspect how a document was split, run PDF and spreadsheet tools. |
| Atelier (کارگاه تولید) | Turn sources into a mind map, podcast script, summary, quiz, slides, flashcards, web page, infographic or document. |
| Tasks (وظایف و ویرایش) | Review a contract clause by clause, and fill in compliance questionnaires from your own evidence. |
| Global library (مخزن سراسری) | Keep files that every workspace can use, with folder rules and a storage quota. |
| Access (کاربران و دسترسی‌ها) | Share a workspace, folder or single file by invitation or link. |
| Settings (تنظیمات و امنیت) | Choose models, connections, allowed hosts, prompts, MCP servers and vault keys. |

Workspaces start from one of five domains: finance and accounting, management, corporate governance, patient care, or general. A domain sets the vocabulary, checklists and prompts, and you can change all of them.

## Run it

You need Docker with Compose.

```bash
cp .env.example .env
```

Fill in these values in `.env`. Compose refuses to start without them:

```
POSTGRES_ADMIN_PASSWORD=
POSTGRES_APP_PASSWORD=
POSTGRES_WORKER_PASSWORD=
QDRANT_API_KEY=
REDIS_PASSWORD=
AUTH_TOKEN_SECRET=        # at least 32 characters, for example: openssl rand -hex 32
```

If you open the app over plain `http://`, also set `AUTH_COOKIE_SECURE=false`. Then:

```bash
docker compose up -d --build
```

Open <http://localhost:3000>. The first visit asks you to create the administrator account.

Without a model, Lenz Research still searches and shows the passages it found. To get written answers, follow [connecting models](docs/configuration.md#models). The model settings screen does not reach the backend yet, so this step uses the API; see [known gaps](docs/known-gaps.md).

## Try the interface only

```bash
npm install
npm run dev
```

With `LENZ_BACKEND_URL` unset, the app answers its own API with sample data and keeps changes in a temporary file. This is a preview, with no Postgres, no Qdrant and no real document search.

## Documentation

Start at [docs/README.md](docs/README.md). To change the code, read [CONTRIBUTING.md](CONTRIBUTING.md). To report a vulnerability, read [SECURITY.md](SECURITY.md).

## Origin and licence

Lenz Research began as a fork of [SurfSense](https://github.com/MODSetter/SurfSense). The last commit that still contains SurfSense's apps is [`dc2299c96`](https://github.com/hdkhosravian/SurfSense/tree/dc2299c96). The code is licensed under [Apache-2.0](LICENSE).
