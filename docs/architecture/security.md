# Security

This page states how access works and where the protections stop.

## Trust boundaries

| Boundary | What is assumed | Control |
|---|---|---|
| Browser to Next.js | Untrusted input | Token checks, limits, browser headers |
| Next.js to backend | Private Docker network | The backend checks every request itself |
| Backend to Postgres | The app role is not trusted to filter | Row-level security |
| Backend to Qdrant | Qdrant knows no users | Owner filter; text is reloaded from Postgres |
| Documents to models | Document text may carry instructions | Wrapped as untrusted text |
| Backend to outside hosts | Addresses may be hostile | Address checks and pinned connections |

## Sign-in and sessions

- The first visitor to an empty installation creates the administrator. After any account exists, this is closed. Create it before you expose the service.
- Self-registration is off in Docker Compose (`ALLOW_SELF_REGISTRATION`).
- Passwords are 8 to 128 characters with a letter and a digit, hashed with scrypt.
- The access token is signed, lasts 30 minutes and is kept in browser memory.
- The refresh token is an `HttpOnly`, `SameSite=Lax` cookie, lasting 30 days. The database stores only its hash.
- Each request checks that the user is active and the session is not revoked.
- Sensitive actions need a sign-in within the last 10 minutes.

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant D as Postgres
    B->>A: email and password
    A->>D: verify hash, create session
    A-->>B: access token, refresh cookie
    B->>A: request with access token
    A->>D: user and session still valid?
    A-->>B: response
    B->>A: refresh with cookie
    A->>D: rotate the session
    alt token already used
        D->>D: revoke the whole token family
        A-->>B: 401, cookie cleared
    else token current
        A-->>B: new access token and cookie
    end
```

A token replaced less than 10 seconds earlier is accepted once more, so two tabs do not sign each other out.

Set `AUTH_TOKEN_SECRET` to at least 32 characters. A shorter value is replaced, without a warning, by a random secret per process. Keep `REQUIRE_API_AUTH` at `true`. With `false`, every request without a token acts as a local administrator.

## Request and password limits

| Limit | Value per minute |
|---|---|
| Sign-in, registration, password routes | 15 |
| Share link redemption | 15 |
| Upload, transforms, pack install | 30 |
| Model work (research, studio, review, questionnaires, MCP) | 60 |
| Other API requests | 180 |

Password attempts are also limited to 10 per 10 minutes per account. Limits count per account, or per address when signed out. Addresses are reliable only behind a proxy that sets `X-Forwarded-For` (`TRUST_PROXY_HOPS`). Limits fall back to per-process memory when Redis is away. JSON bodies are capped at 10 MB.

## Roles and grants

The owner has full control. Grants give `viewer`, `editor` or `admin` on a workspace, folder or document, and can expire. A grant is `allow` or `deny`. A new member must accept an invitation.

```mermaid
flowchart TD
    A["Request for a document"] --> O{"Caller owns the workspace?"}
    O -- yes --> Y["Allowed"]
    O -- no --> G{"Accepted, unexpired allow grant?"}
    G -- no --> N["Denied"]
    G -- yes --> W{"Workspace-wide deny?"}
    W -- yes --> N
    W -- no --> D{"Folder or document denied?"}
    D -- yes --> N
    D -- no --> S{"Inside what was granted?"}
    S -- no --> N
    S -- yes --> R["Role: document rule, then nearest folder, then workspace"]
```

- A deny always wins. A folder deny covers its subfolders.
- A workspace admin manages people below admin. Only the owner manages admins.
- An admin cannot share something closed to them, or grant access that outlasts their own.
- Deny rules follow to files that are made from a denied document.

## Compiled gates and row-level security

The server compiles each member's grants into one gate row ([gate_logic.py](../../backend/access_control/gate_logic.py)). Postgres policies read the gate, so the database enforces access too ([migrations](../../backend/db/migrations/versions)). A gate expires with its shortest rule. A background task rebuilds expired gates every 30 seconds.

Row-level security is forced on tenant tables. The app and worker roles are not superusers and cannot bypass it. The worker role is trusted to see every tenant's rows. The administrator account gets no extra access to other people's workspaces.

## What owners and members see

| | Workspace owner | Member with the whole workspace | Member limited to folders or documents, or with a deny |
|---|---|---|---|
| Documents | All, including members' uploads | All | Only what is open to them |
| Saved conversations | All, including members' | Those whose recorded documents are all open to them | The same |
| Saved outputs, review and questionnaire rows | All | All | Same rule as conversations |
| Owner's global library | Yes | Not searched or opened | Not searched or opened |
| Model settings | Edits them | Their calls use the owner's | Their calls use the owner's |
| Audit log | Yes | No | No |

An owner's saved conversation that quotes the owner's global library is hidden from members, because they cannot open that source. The same happens to a conversation that quotes a document which was later deleted.

A conversation that cites and mentions no document, such as some refusals, is visible to limited members too. One whose sources are not recorded is visible to members with the whole workspace only.

A member's own global library is searched only in workspaces that the member owns. Documents a member uploads to a shared workspace belong to its owner.

## Share links

- Tokens are random. Only the SHA-256 hash is stored.
- A link gives `viewer` or `editor`, never `admin`.
- Defaults are 1 use and 72 hours. Maximums are 100 uses and 30 days.
- A password is optional. The user must be signed in to redeem.
- Revoking a link stops new redemptions. Access already granted stays until you remove the grant.

## The browser vault

- The browser derives a key from a passphrase (PBKDF2-SHA256, at least 600,000 iterations) and creates a key per workspace.
- The server stores only wrapped keys.
- **These keys do not encrypt documents.** Document text in Postgres is readable.
- With the vault on and no server indexing opt-in, new uploads are refused and search vectors are removed. Text already stored stays, and research can still find it by keywords.
- The identity redaction tool previews text only. It does not change uploaded documents.

## Stored secrets

MCP authorization headers are encrypted with AES-256-GCM. The key comes from `MCP_CREDENTIAL_KEY`, or else `AUTH_TOKEN_SECRET`. Changing the key makes stored values unreadable. Server API keys from the environment are sent only to the exact configured scheme, host and port. The application does not encrypt databases or volumes at rest.

## Outbound addresses and offline mode

Model, rerank, embedding, web import and MCP addresses are checked ([ssrf.py](../../backend/security_guard/ssrf.py)).

- Only `http` and `https`, with no credentials in the address.
- Cloud metadata addresses are always blocked.
- Private addresses are blocked unless `ALLOW_PRIVATE_NETWORK_ENDPOINTS` or a server allow list permits them. Loopback is allowed for model and tool services.
- `ALLOWED_*_HOSTS` set the server ceiling. A user's host rules can only narrow it.
- The connection uses the checked IP address and does not follow redirects by itself.

By default, a new workspace is in offline mode. External models, Gemini, web import and external MCP servers are then refused. Offline mode accepts only loopback names, `host.docker.internal` and permitted private IP addresses. A Docker service name is refused.

## Browser headers and containers

- Next.js sets a content security policy, `nosniff`, frame limits, a referrer and permissions policy, and HSTS in production ([next.config.ts](../../next.config.ts)). The policy allows inline scripts.
- Only the frontend publishes a port. Compose provides no TLS, so put a TLS proxy in front.
- All services set `no-new-privileges`. Qdrant, backend, worker and frontend drop all capabilities.
- Containers can reach the internet; the application rules above limit what it calls.
- The backend container holds the database admin address, for migrations ([docker-compose.yml](../../docker-compose.yml)).

## Audit events

Sharing, vault, settings, MCP and pack installs are recorded in an append-only table. Each owner's entries form a hash chain that the browser can verify. Sign-ins and document reads are not in this log. The chain shows edits to entries; it does not protect against a database administrator who rewrites the whole chain.

See [operations](../guides/operations.md) and [limitations](../limitations.md).
