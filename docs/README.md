# Lenz Research documentation

These pages describe what the code does now. When you change behaviour that a page describes, change the page in the same commit.

| Page | Read it to |
|---|---|
| [Architecture](architecture.md) | See the parts, how a request travels, and where things live |
| [Frontend](frontend.md) | Work on the Next.js app and the preview mode |
| [API](api.md) | Look up every route, limit and error code |
| [Data model](data-model.md) | Understand the tables, row-level security and migrations |
| [Ingestion](ingestion.md) | Follow a file from upload to searchable |
| [Research](research.md) | Follow a question from planning to a checked answer |
| [Domains and prompts](domains-and-prompts.md) | Change what a domain knows and what the model is told |
| [Tools](tools.md) | Work on the atelier, redline, questionnaires, transforms, job packs, web import and MCP |
| [Access control](access-control.md) | Understand roles, invitations and share links |
| [Security](security.md) | Understand sign-in, the vault, the audit log and outbound rules |
| [Configuration](configuration.md) | Look up every environment variable |
| [Operations](operations.md) | Deploy, upgrade, back up and troubleshoot |
| [Development](development.md) | Set up, test and find your way around |
| [Known gaps](known-gaps.md) | See what the interface promises but the code does not do yet |
| [Inherited code](inherited-code.md) | Know which folders came from SurfSense and are not part of the product |

[`contracts/`](contracts/README.md) holds file formats and signed samples that tests in the inherited code read. Do not edit it by hand.
