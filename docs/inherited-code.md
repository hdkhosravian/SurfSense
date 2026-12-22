# Inherited code

Lenz Research began as a copy of [SurfSense](https://github.com/MODSetter/SurfSense). These folders come from it. They carry the new name but are not part of the running product: `docker-compose.yml` does not build them, and the API does not serve them.

| Path | What it is |
|---|---|
| `lenz_local/` | An Electron desktop app with its own backend and frontend |
| `www/` | The marketing site, desktop update feed and old user documentation |
| `backend/license/`, `backend/mailer/` | Licence sales and email |
| `backend/plugins/` | Plugin servers, registry and SDK |
| `docker/` | Images and installers for the desktop app's server edition |
| `plans/` | SurfSense business notes, unchanged |
| `docs/contracts/` | File formats and signed samples shared by the folders above |
| `.agents/skills/` | Instructions for coding agents |
| Most of `.github/workflows/` | Builds and releases for the folders above |

## Before you use any of it

- **Signing keys.** The desktop app trusts SurfSense's public keys for updates, plugins and licences. You cannot publish any of these without replacing the keys.
- **Statements by SurfSense.** The terms, privacy policy, announcements and changelog in `www/` describe SurfSense's service and still use its name. Rewrite them before publishing the site.
- **Addresses.** `lenzresearch.com` and the `ghcr.io/hdkhosravian/lenz` images are placeholders until someone sets them up.
- **Existing installs.** The renamed desktop app does not find data saved by the SurfSense app.

## Old design documents

Comments in these folders mention files under `docs/architecture/`, `docs/adr/` and `docs/proposals/`. Those described SurfSense and were removed. Read them in git at commit `dc2299c96`:

```bash
git show dc2299c96:docs/README.md
```

Comments in `backend/rag_core/` that say "ADR 0033" mean the cosine floor rule, now described in [ingestion](ingestion.md#embeddings).
