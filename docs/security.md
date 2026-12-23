# Security

To report a vulnerability, read [SECURITY.md](../SECURITY.md).

## Sign-in

- Passwords are hashed with scrypt. They need 8 characters, with at least one letter and one digit.
- The access token lasts 30 minutes, and the browser keeps it in memory only.
- The refresh token lasts 30 days in an `HttpOnly` cookie limited to `/api/v2/auth`. The database stores only its hash.
- Each refresh issues a new token. If an old one is used again, every session in that family ends. A repeat within 10 seconds is refused without ending the family, because two tabs can refresh together.
- Sensitive actions, such as rotating a vault key, need a sign-in from the last 10 minutes. Otherwise the API returns `STEP_UP_REQUIRED`.
- One account accepts 10 password checks in 10 minutes, at sign-in, at the repeated sign-in for sensitive actions and at a password change, whatever address they come from. The eleventh gets `429`. Someone can therefore keep a person out for ten minutes by guessing; that is the price of stopping a guess from many addresses.
- A wrong password and an unknown address get the same answer at sign-in. Registration says when an address is taken, so leave `ALLOW_SELF_REGISTRATION` off unless strangers may sign up.

If `AUTH_TOKEN_SECRET` is shorter than 32 characters, the backend uses a random one, and every restart signs everyone out.

`REQUIRE_API_AUTH=false` treats every request as a development administrator. Never use it on a machine that others can reach.

## Tenant isolation

The API and worker use database roles that cannot bypass row-level security. See [data model](data-model.md#row-level-security).

What keeps one person's data from another:

- **Postgres.** Every table except `alembic_version` has row-level security enabled and forced. Without a user set, the application role sees no row in any table, and it cannot switch row security off or change a table. The functions that run with their owner's rights are the only way around the policies. They serve sign-in, invitations, share links and a workspace's model settings; each one sets its `search_path`, checks the caller that it acts for, and can be called by the application roles only.
- **Qdrant.** Collections are shared by everyone who uses the same embedding model. Every search, read, change and delete carries the owner's id, which the server takes from the checked workspace or the token, never from the request. A hit is read again from Postgres under the caller's own rights before it is used.
- **Files.** A stored file lives under its owner's prefix, and a download checks the document through the same rules as reading it. Downloads are sent as attachments with `nosniff`, so an uploaded HTML file cannot run in the app's origin.
- **Redis.** Queue jobs hold ids, not text. The embedding cache is keyed by the model's address, name and size and by the text, so a vector can only come from the server that the reader also uses.

[`tests/test_end_to_end.py`](../backend/tests/test_end_to_end.py) checks that two people with one model share collections and each sees only their own document. In December 2026 the running application was also probed as three people: an owner, a stranger, and a viewer who is denied one document and one folder. The stranger and the viewer called all 111 routes with the owner's ids in paths, queries and bodies. No reply held the owner's text, titles, names or stored secrets, no write by the viewer succeeded, and access ended when the owner revoked it.

Inside a shared workspace the same care applies to roles and deny rules: an admin cannot pass on or delete what a deny rule closes to them, and a member's own library is not searched there. See [access control](access-control.md).

What a member of a shared workspace does learn: the addresses of the owner's model servers, because a workspace works with its owner's models, and the name and email address of the owner. An admin of the workspace also sees the email addresses of its members.

## Vault

The vault manages encryption keys in the browser:

- Each workspace has its own AES-256-GCM key.
- That key is wrapped twice: with a key derived from the passphrase (PBKDF2-SHA256, 600,000 rounds, at least 12 characters) and with a recovery key.
- The server stores only wrapped keys, with a version number. A save must name the version it replaces, and new keys need an explicit rotation, so a device with an old copy cannot overwrite the keys.
- Replacing the stored keys needs a recent sign-in. The server refuses a stale save with `409`. Losing both the passphrase and the recovery key loses the workspace keys.
- The vault locks after 15 idle minutes by default, and slows down after failed attempts.

**These keys do not encrypt documents**, and the interface says so. The server needs the text; see [why the server can read documents](architecture.md#why-the-server-can-read-documents). What the vault does change: when server indexing is off, the backend refuses new uploads to that workspace and removes its entries from Qdrant. Protect documents with disk encryption and by controlling who can reach the server.

The security screen can also mask personal data, such as national ids, cards and phone numbers, in a text that you paste there. It does not change uploaded documents.

## Outbound requests

Before the backend calls a model server, MCP server or website, it checks the address:

- Only `http` and `https`, with no user name or password in the URL.
- Cloud metadata and link-local addresses are always refused.
- Every address that the name resolves to is checked, and each redirect is checked again.
- The connection goes to the address that was checked, with the original name in the `Host` header and the TLS check. A name that changes after the check has no effect. `security_guard/pinned_http.py` does this; use it for every address that a user can set. It ignores proxy settings from the environment.
- Private addresses are allowed only where local model servers are expected.

`ALLOWED_*_HOSTS` sets the most that anyone may reach. Users can narrow that list in settings, but not widen it. Models reach only the hosts that are on in the person's list. Web import and MCP reach any public host until the person adds a rule of that kind, or a general one.

An offline workspace can reach only internal servers. This holds for models, web import, web search and MCP. The server reads the stored value of the workspace; a request can make it stricter but not looser. Only the owner or an admin of the workspace can change it. The global library and personal settings, such as connection tests, follow the person's own switch. Both start offline.

A name that Docker or your local network resolves, other than `host.docker.internal`, counts as external. Use the IP address of such a server, and add it to `ALLOWED_*_HOSTS`.

## Stored secrets

Credentials for MCP servers and connections are encrypted with AES-256-GCM. The key comes from `MCP_CREDENTIAL_KEY`, or from `AUTH_TOKEN_SECRET` if that is empty. Changing the key makes stored credentials unreadable, so people must enter them again.

## Audit log

Security events go to `security_audit_events`: sharing, vault, settings, job packs and MCP servers. Each owner has one chain. Events that the browser reports itself start with `client.`. A trigger blocks updates and deletes, and each event includes the hash of the one before, so a change breaks the chain. The security screen can verify it. Someone with full control of the database can still remove the trigger, so export the log if you need independent proof.

## Browser

The interface sends a content security policy that allows scripts, styles, frames and connections from its own origin only, forbids plugins, and lets only its own origin show it in a frame (`frame-ancestors 'self'` and `X-Frame-Options`). Inline scripts are allowed, because Next.js writes them without a nonce; the interface never puts document or model text into the page as HTML, and Markdown is rendered without raw HTML. The access token is kept in memory, never in browser storage.

## Request limits

Limits are per address and minute:

| Group | Requests |
|---|---|
| Sign-in and password routes | 15 |
| Redeeming share links | 15 |
| Uploads and other heavy file work | 30 |
| Model calls | 60 |
| Everything else in `/api/v2` | 180 |

A request with a valid token counts against its account, so a shared office address does not use up one limit and a forged address does not avoid it. Other requests, such as sign-in, count against the address.

Redis holds the counters. Without Redis each process counts separately, and logs a warning. Its table holds 8,192 counters; when it is full, a counter is dropped only after its own window has passed, so a flood of short-lived visitors cannot reset the ten-minute count of wrong passwords. Set `TRUST_PROXY_HOPS` to the number of your proxies that add to `X-Forwarded-For`. Too low, and visitors share one limit; too high, and a visitor can fake an address to avoid the limit. JSON bodies are capped at 10 MB and files at 50 MB.
