<p align="center"><img src="public/brand/logo.svg" alt="Lenz Research" width="360"></p>

[فارسی](README.fa.md)

Lenz Research is a private research workspace for Persian and English documents. You put contracts, financial reports, board papers or patient files in a workspace, ask questions, and get answers that cite the passage they came from. When the evidence is too weak, it says so instead of guessing.

The interface is Persian and right to left. You run it on your own machines, and it can work with local models only.

## What it does

| Section | What you do there |
|---|---|
| Research desk (میز پژوهش) | Ask questions over chosen documents and folders, with citations and a check of the numbers |
| Documents (کتابخانه اسناد) | Upload files, organise folders, import web pages, inspect how a document was split |
| Atelier (کارگاه تولید) | Turn sources into a mind map, podcast script, summary, quiz, slides and more |
| Tasks (وظایف و ویرایش) | Review a contract clause by clause, and fill in questionnaires from your own evidence |
| Global library (مخزن سراسری) | Keep files that all your workspaces can use |
| Access (کاربران و دسترسی‌ها) | Share a workspace, folder or single file by invitation or link |
| Settings (تنظیمات و امنیت) | Choose models, connections, allowed hosts, prompts and keys |

Details: [product](docs/product.md).

## How it fits together

```mermaid
flowchart LR
    Browser --> Web["Next.js interface"]
    Web -->|"/api/v2 proxy"| API["FastAPI backend"]
    API --> Postgres[("Postgres: data and row-level security")]
    API --> Qdrant[("Qdrant: search index")]
    API --> Redis[("Redis: queue, limits, cache")]
    API --> Blobs[("File storage")]
    Redis --> Worker["Worker: ingestion and upkeep"]
    Worker --> Postgres
    Worker --> Qdrant
    API -.-> Models["Model server: local or Gemini"]
    Worker -.-> Models
```

Details: [architecture](docs/architecture/overview.md).

## Run it

You need Docker with Compose.

```bash
cp .env.example .env    # then fill in the six required secrets
docker compose up -d --build
```

Open <http://localhost:3000> and create the administrator account. [Getting started](docs/getting-started.md) covers the secrets, connecting a model and the first cited answer.

To look at the interface only, with sample data and no backend: `npm ci && npm run dev`.

## Documentation

Start at [docs/README.md](docs/README.md). To change the code, read [CONTRIBUTING.md](CONTRIBUTING.md). To report a vulnerability, read [SECURITY.md](SECURITY.md).

## Licence

[Apache-2.0](LICENSE). See [NOTICE](NOTICE).
