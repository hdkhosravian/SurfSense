# Access control

The code is in `backend/access_control/`. Postgres row-level security enforces the result; see [data model](data-model.md#row-level-security).

## Roles

| Role | Can |
|---|---|
| Viewer | Read and ask questions |
| Editor | Also add and change content |
| Admin | Also share, and manage other people's access |
| Owner | Everything, including deleting the workspace |

These are roles inside a workspace. A user account also has its own role, `admin` or `member`. The first account, created through bootstrap, is the administrator.

## What can be shared

A grant targets a workspace, one folder, one document, or the global library.

- Access to a folder includes its subfolders.
- A deny rule beats an allow rule, and also covers subfolders.
- Access to only a folder or document does not show the rest of the workspace.

## Invitations

`POST /api/v2/access/grants` creates a pending invitation for a registered user. It gives no access until that person accepts. Owners and admins can change or revoke it later, and it can have an end date.

To find someone, the interface looks up their exact email address. Any signed-in user can do this, so an account holder can learn whether an address is registered.

## Share links

A link gives the role of viewer or editor to someone who signs in and redeems it.

| Setting | Default | Limit |
|---|---|---|
| Uses | 1 | 100 |
| Lifetime | 72 hours | 720 hours |
| Password | None | Optional |

The server shows the token once and stores only its SHA-256 hash. Redeeming is atomic, so two people cannot take the last use. An owner cannot redeem their own link, and an existing member does not use one up.

## How it is enforced

Accepting, changing or revoking access recompiles the person's rules into one row in `compiled_member_gates`. The row-level security policies read that row, and the search filter uses the same rules. Research then reads each result again from Postgres, so an outdated search index cannot reveal a document.

`lib/access-control/` repeats the rules in the browser to hide buttons. It protects nothing by itself.
