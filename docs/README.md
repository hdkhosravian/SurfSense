# Lenz Research documentation

These pages describe what the code does now. When you change behaviour that a page describes, change the page in the same commit.

## Start

| Page | Read it to |
|---|---|
| [Product](product.md) | See what each part of the application does |
| [Getting started](getting-started.md) | Run it and get a first cited answer |

## Architecture

| Page | Read it to |
|---|---|
| [Overview](architecture/overview.md) | See the services and how a request travels |
| [Backend](architecture/backend.md) | Find the module that does a job |
| [Frontend](architecture/frontend.md) | Work on the Next.js app and the preview mode |
| [Data model](architecture/data-model.md) | Understand the tables, row-level security and migrations |
| [Ingestion](architecture/ingestion.md) | Follow a file from upload to searchable |
| [Full review](architecture/full-review.md) | See how every document of a scope is read against one criterion, and how much may be missing |
| [Ledger, register and calculations](architecture/ledger.md) | See how a figure gets its company, period and check, and how totals are calculated |
| [Retrieval](architecture/retrieval.md) | Follow a question to a checked answer |
| [Security](architecture/security.md) | Understand sign-in, access control, the vault and outbound rules |

## Reference and guides

| Page | Read it to |
|---|---|
| [API](reference/api.md) | Look up a route, a limit or an error |
| [Configuration](reference/configuration.md) | Look up an environment variable |
| [Development](guides/development.md) | Set up, test and make a change |
| [Operations](guides/operations.md) | Deploy, upgrade, back up and troubleshoot |
| [Limitations](limitations.md) | See what the application does not do yet |

## Plans

| Plan | State |
|---|---|
| [Exact answers over many documents](superpowers/plans/00-read-first.md), with its [design](superpowers/specs/2026-12-23-exact-answers-design.md) | Designed and tried on a copy. Not built yet |
