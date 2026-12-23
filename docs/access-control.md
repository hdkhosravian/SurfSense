# Access control

The code is in `backend/access_control/`. Postgres row-level security enforces the result; see [data model](data-model.md#row-level-security).

## Roles

| Role | Can |
|---|---|
| Viewer | Read and ask questions |
| Editor | Also add and change content, and rename the workspace. An editor of only some folders or documents changes those, but not what belongs to the whole workspace: saved conversations, outputs, review findings and questionnaires |
| Admin | Also share, manage other people's access, change the workspace's settings, scope and folder protection, and purge documents. An admin of only some folders cannot change settings |
| Owner | Everything, including deleting the workspace |

These are roles inside a workspace. A user account also has its own role, `admin` or `member`. The first account, created through bootstrap, is the administrator.

## What can be shared

A grant targets a workspace, one folder or one document. The global library cannot be shared: it belongs to one account.

- Access to a folder includes its subfolders.
- The rule closest to the item decides the role: document, then folder, then workspace. A folder rule can raise or lower what the workspace rule gives.
- A deny rule beats an allow rule, and also covers subfolders. An allow rule below a closed folder does not open it again.
- A deny rule on the workspace closes all of it.
- Access to only a folder or document does not show the rest of the workspace.

## Invitations

`POST /api/v2/access/grants` creates a pending invitation for a registered user. It gives no access until that person accepts; only that person can. A deny rule, and a rule for someone who has already joined the workspace, apply at once. The owner and admins of the whole workspace can change or revoke a rule later, and it can have an end date. An admin of only some folders cannot manage sharing.

Only the owner can make, change or remove an admin, or add any rule for one. An admin whose own access has an end date cannot give access that lasts longer.

A deny rule also limits what an admin can do with the rest. An admin cannot share the workspace, or a folder, while it holds a folder or document that is closed to them: whoever received it could open the closed part and show it to the admin. For the same reason they cannot delete such a folder. They see the rule in the list of rules, without the name of what it closes. The owner can do all of this.

An unregistered email address gets `404`. Someone who may share a workspace can therefore learn whether an address is registered.

## What a member's own library adds

A person's global library is private. It is searched only in workspaces that the person owns. In someone else's workspace a question searches that workspace only, because the answer and its passages are saved there for the owner and other members to read.

A member can still pick a document of their own library as a source for an [output or a review](tools.md) in a shared workspace. The result is then saved in that workspace, so do this only with a document that its members may read.

## Files made from other files

A file made with a [transform](tools.md) stays closed to everyone who may not open one of its sources. The new file gets its own deny rule for each of those people, with the same end date, and the owner can see and change it. A rule on a folder is copied only when the new file is outside that folder.

## Share links

A link gives the role of viewer or editor to someone who signs in and redeems it.

| Setting | Default | Limit |
|---|---|---|
| Uses | 1 | 100 |
| Lifetime | 72 hours | 720 hours |
| Password | None | Optional |

The server shows the token once and stores only its SHA-256 hash. Redeeming is atomic, so two people cannot take the last use. An owner cannot redeem their own link, and an existing member does not use one up.

The lifetime limits when a link can be redeemed, not how long the access lasts. Access gained through a link stays after the link expires or is revoked; revoke that person's access to end it.

## How it is enforced

Accepting, changing or revoking access recompiles the person's rules into one row in `compiled_member_gates`. That row ends with the shortest rule in it. The worker then rebuilds it from the rules that are left, within 30 seconds; until then the person has no access to the workspace. The row-level security policies read that row, and the search filter uses the same rules. Research then reads each result again from Postgres, so an outdated search index cannot reveal a document.

`lib/access-control/` repeats the rules in the browser to hide buttons. It protects nothing by itself.
