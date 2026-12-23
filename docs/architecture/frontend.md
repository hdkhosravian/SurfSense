# Frontend

The interface is a Next.js application at the repository root. It is one page that switches between screens. All data comes from `/api/v2/*`.

Related pages: [overview](overview.md), [backend](backend.md), [API reference](../reference/api.md), [product](../product.md).

## Structure

```mermaid
flowchart TD
    page["app/page.tsx"] --> shell["lenz-shell.tsx"]
    layout["app/layout.tsx"] --> providers["AuthProvider, VaultProvider"]
    providers --> shell
    shell --> screens["Screens in components/workspace"]
    shell --> store["use-workspace-store.ts"]
    store --> slices["Slices in hooks/ and global-library/"]
    slices --> client["lib/v2-client.ts"]
    providers --> client
    screens --> store
    screens --> ui["components/ui"]
    client --> route["app/api/v2 route"]
    route -->|"backend URL set"| proxy["lib/backend-proxy.ts"]
    route -->|"not set"| preview["lib/v2-preview-runtime"]
```

| Folder | Content |
| --- | --- |
| [`app/`](../../app) | Root layout, the single page, error pages, global styles, the API route |
| [`components/auth/`](../../components/auth) | Sign-in screen and password change dialog |
| [`components/providers/`](../../components/providers) | Session state and vault state |
| [`components/ui/`](../../components/ui) | Small building blocks: button, dialog, input, tabs and so on |
| [`components/workspace/`](../../components/workspace) | The screens, dialogs, navigation and state hooks |
| [`lib/`](../../lib) | API client, types, pure rules and the preview runtime |

## Screens

The shell is [`lenz-shell.tsx`](../../components/workspace/lenz-shell.tsx). The navigation items are in [`nav-config.ts`](../../components/workspace/nav-config.ts). Every screen except the research desk is loaded when first opened.

| Id | Label | Component |
| --- | --- | --- |
| `research` | میز پژوهش (research desk) | `research-desk.tsx` |
| `vault` | کتابخانه اسناد (documents) | `document-vault.tsx` |
| `atelier` | کارگاه تولید (generated outputs) | `artifact-atelier.tsx` |
| `redline` | وظایف و ویرایش (review and questionnaires) | `redline-studio.tsx` |
| `global-library` | مخزن سراسری (global library) | `global-library/global-library-view.tsx` |
| `access` | کاربران و دسترسی‌ها (sharing) | `access-control/access-hub-view.tsx` |
| `privacy` | تنظیمات و امنیت (settings) | `privacy-settings.tsx` |

Two more views sit outside the navigation: the sign-in screen, and `access-control/shared-session-view.tsx` for content someone shared. On small screens a bottom bar shows five items; the drawer shows all seven. The settings screen has tabs for domains (with job packs), security, Persian retrieval, models, network, MCP, and general options.

If the server cannot be reached while checking the session, the shell shows a retry screen instead of the sign-in form.

## State

There is no state library. React hooks and two contexts hold everything.

| Piece | Holds |
| --- | --- |
| [`auth-provider.tsx`](../../components/providers/auth-provider.tsx) | Current user, sign-in actions, password re-check |
| [`vault-provider.tsx`](../../components/providers/vault-provider.tsx) | Vault keyring and unlock state |
| [`use-workspace-store.ts`](../../components/workspace/use-workspace-store.ts) | Workspaces and the active one; joins the slices below |
| `hooks/use-documents-slice.ts` | Documents and folders |
| `hooks/use-research-slice.ts` | Research threads and streaming answers |
| `hooks/use-settings-slice.ts` | Settings, models, hosts, packs, MCP |
| `hooks/use-studio-tools-slice.ts` | Outputs, review and questionnaires |
| `global-library/use-global-library-actions.ts` | Global library |
| `access-control/use-access-control.ts` | Grants, share links, shared sessions |

The access token is kept in memory only. The refresh token is an HttpOnly cookie set by the server. The theme choice is stored in `localStorage` as `lenz-theme`.

## API client

[`lib/v2-client.ts`](../../lib/v2-client.ts) is the one place that calls the server.

- `v2Fetch` sends JSON or form data with the bearer token. On status 401 it refreshes the session once and retries.
- `v2StreamSse` reads server-sent events for streaming answers.
- Failures throw `V2ApiError` with the status and, when present, a code such as `STEP_UP_REQUIRED`.
- [`lib/api-fields.json`](../../lib/api-fields.json) lists the request fields the backend accepts. A backend test keeps it current, and [`lib/api-contract.test.ts`](../../lib/api-contract.test.ts) checks the client against it.

## The /api/v2 proxy route

[`app/api/v2/[...path]/route.ts`](../../app/api/v2/[...path]/route.ts) handles GET, POST, PUT, PATCH and DELETE. It rejects unsafe path segments, then picks one of two targets:

- `LENZ_BACKEND_URL` is set: [`lib/backend-proxy.ts`](../../lib/backend-proxy.ts) forwards the request to the backend.
- It is not set: the preview runtime answers.

Security headers, including the Content Security Policy, are set in [`next.config.ts`](../../next.config.ts).

## Preview runtime

[`lib/v2-preview-runtime/`](../../lib/v2-preview-runtime) imitates the backend with the same paths and the same client types. [`router.ts`](../../lib/v2-preview-runtime/router.ts) tries the handlers for auth, domain profiles, workspaces and documents, research and studio, then settings, access and vault. [`store.ts`](../../lib/v2-preview-runtime/store.ts) keeps state in memory and in a JSON file. Sample data comes from [`lib/seed-data.ts`](../../lib/seed-data.ts) and [`lib/global-library/seed.ts`](../../lib/global-library/seed.ts). A new endpoint needs a preview handler too if the interface should work without a backend.

## Right-to-left and Persian

- The root layout sets `lang="fa"` and `dir="rtl"`. Toasts are right-to-left as well.
- The fonts are Vazirmatn for text and JetBrains Mono for code.
- Numbers shown to people go through `toPersianDigits` in [`lib/research-engine.ts`](../../lib/research-engine.ts). Dates use the `fa-IR` locale, see [`lib/persian-date.ts`](../../lib/persian-date.ts).
- Latin fields such as email and addresses set left-to-right direction on the element.
- Rules for new code: interface text is Persian, and layout uses logical CSS properties (start and end rather than left and right).

Frontend tests run with `npx tsx --test`, see the [development guide](../guides/development.md).
