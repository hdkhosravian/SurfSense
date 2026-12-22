# Security

To report a vulnerability, read [SECURITY.md](../SECURITY.md).

## Sign-in

- Passwords are hashed with scrypt. They need 8 characters, with at least one letter and one digit.
- The access token lasts 30 minutes, and the browser keeps it in memory only.
- The refresh token lasts 30 days in an `HttpOnly` cookie limited to `/api/v2/auth`. The database stores only its hash.
- Each refresh issues a new token. If an old one is used again, every session in that family ends.
- Sensitive actions, such as rotating a vault key, need a sign-in from the last 10 minutes. Otherwise the API returns `STEP_UP_REQUIRED`.

If `AUTH_TOKEN_SECRET` is shorter than 32 characters, the backend uses a random one, and every restart signs everyone out.

`REQUIRE_API_AUTH=false` treats every request as a development administrator. Never use it on a machine that others can reach.

## Tenant isolation

The API and worker use database roles that cannot bypass row-level security. See [data model](data-model.md#row-level-security).

## Vault

The vault manages encryption keys in the browser:

- Each workspace has its own AES-256-GCM key.
- That key is wrapped twice: with a key derived from the passphrase (PBKDF2-SHA256, 600,000 rounds, at least 12 characters) and with a recovery key.
- The server stores only wrapped keys. Losing both the passphrase and the recovery key loses the workspace keys.
- The vault locks after 15 idle minutes by default, and slows down after failed attempts.

**These keys do not protect documents yet.** Nothing encrypts content with them; see [known gaps](known-gaps.md#the-vault-does-not-encrypt-documents). Until that changes, protect documents with disk encryption and by controlling who can reach the server.

## Outbound requests

Before the backend calls a model server, MCP server or website, it checks the address:

- Only `http` and `https`, with no user name or password in the URL.
- Cloud metadata and link-local addresses are always refused.
- Every address that the name resolves to is checked, and each redirect is checked again.
- Private addresses are allowed only where local model servers are expected.

`ALLOWED_*_HOSTS` sets the most that anyone may reach. Users can narrow that list in settings, but not widen it.

An air-gapped workspace can reach only internal model servers. For uploads, research, the atelier, clause review and questionnaires, a request can make this stricter but not looser. Web import, web search, connection tests and the embedding probe do not look at the workspace. They follow the `airGapped` value in the request itself, so the switch protects against accidents there, not against a user who calls the API directly. To block them for everyone, use the host lists or a firewall.

## Stored secrets

Credentials for MCP servers and connections are encrypted with AES-256-GCM. The key comes from `MCP_CREDENTIAL_KEY`, or from `AUTH_TOKEN_SECRET` if that is empty. Changing the key makes stored credentials unreadable, so people must enter them again.

## Audit log

Security events go to `security_audit_events`. A trigger blocks updates and deletes, and each event includes the hash of the one before, so a change breaks the chain. The security screen can verify it. Someone with full control of the database can still remove the trigger, so export the log if you need independent proof.

## Request limits

Limits are per address and minute:

| Group | Requests |
|---|---|
| Sign-in and password routes | 15 |
| Redeeming share links | 15 |
| Uploads and other heavy file work | 30 |
| Model calls | 60 |
| Everything else in `/api/v2` | 180 |

Redis holds the counters. Without Redis each process counts separately. Set `TRUST_PROXY_HOPS` to the number of your proxies that add to `X-Forwarded-For`. Too low, and visitors share one limit; too high, and a visitor can fake an address to avoid the limit. JSON bodies are capped at 10 MB and files at 50 MB.
