# Frontend

A Next.js 15 and React 19 app at the repository root. It uses Tailwind CSS 4 and Radix primitives. The page is a single client-side shell; there is one URL.

## Layout

| Path | Holds |
|---|---|
| `app/layout.tsx` | `lang="fa" dir="rtl"`, fonts (Vazirmatn, JetBrains Mono), providers, toasts |
| `app/globals.css` | Colour tokens for light and dark themes |
| `app/api/v2/[...path]/route.ts` | The gateway to the backend or the preview |
| `components/providers/` | `AuthProvider` (session) and `VaultProvider` (vault keys) |
| `components/workspace/lenz-shell.tsx` | The frame. Loads each section on first use |
| `components/workspace/nav-config.ts` | The seven sections and the five on the mobile bar |
| `components/workspace/use-workspace-store.ts` | Client state, split into the slices in `hooks/` |
| `components/ui/` | Base components |
| `lib/v2-client.ts` | The only place that calls `/api/v2` |

## Sections

| Section id | Component |
|---|---|
| `research` | `research-desk.tsx` |
| `vault` (the document library) | `document-vault.tsx` |
| `atelier` | `artifact-atelier.tsx` |
| `redline` | `redline-studio.tsx` |
| `global-library` | `global-library/global-library-view.tsx` |
| `access` | `access-control/access-hub-view.tsx` |
| `privacy` (settings) | `privacy-settings.tsx`, with `persian-rag-settings.tsx`, `domain-prompt-studio.tsx` and `security-center-panel.tsx` |

The section id `vault` means the document library. The key vault is a different thing; it lives in `VaultProvider` and `vault-dialogs.tsx`.

## Calling the API

Use `v2Client` from `lib/v2-client.ts`. It holds the access token in memory only, refreshes it through the `HttpOnly` cookie, and turns errors into `V2ApiError`. Use `v2StreamSse` for streams.

When `LENZ_BACKEND_URL` is set, the gateway forwards the request and keeps cookies, uploads and streams intact. If the backend cannot be reached it returns `502` with the code `BACKEND_UNREACHABLE`.

## Preview mode

With `LENZ_BACKEND_URL` unset, `lib/v2-preview-runtime/` answers `/api/v2` inside the Next.js process. It starts from the sample data in `lib/seed-data.ts` and saves changes to `/tmp/lenz-v2-preview-state.json`, or to `LENZ_PREVIEW_STATE_FILE`.

Use it to work on the interface. It is not a smaller backend:

- It has no Postgres, Qdrant, Redis or worker, and `/api/v2/system/status` reports `backendMode: "v2-embedded-preview"`.
- Its password rule is stricter than the backend's: 10 characters and three character classes, against 8 characters with a letter and a digit.

When you change an API response, change the preview handler too, or the interface breaks in one of the two modes.

## Browser-side libraries

| Path | Holds |
|---|---|
| `lib/vault-crypto/` | Vault encryption, audit chain checks, and personal-data redaction. See [security](security.md) |
| `lib/access-control/` | Role resolution for the interface. The backend makes the real decision |
| `lib/domain-profiles/` | The same domain presets and prompt resolver as `backend/domain_profiles/`. Change both together |
| `lib/directory-tree.ts`, `lib/global-library/` | Folder rules, mirrored from `backend/workspaces/policy.py` |
| `lib/persian-rag/` | An earlier TypeScript version of the document pipeline. The app uses only `document-id-rebinder.ts`; the rest is covered by its tests but not called. The live pipeline is in `backend/rag_core/` |

## Writing interface text

- Write interface text in Persian, and use logical CSS properties (`ms-`, `pe-`, `start`, `end`) so right-to-left layout holds.
- Show file names with `FilenameLabel`, which keeps a Latin extension from jumping to the wrong side.
- Use the colour tokens from `globals.css`, not raw colours, so both themes work.
