"""The packs that steer one AI feature in one workspace."""

from __future__ import annotations

from typing import Any, NamedTuple

from sqlalchemy import select

from db.schema import JobPackRow

ALL = "all"


class ActivePacks(NamedTuple):
    names: list[str]
    # Every rule and instruction of every pack: a pack that is only partly applied looks applied.
    instructions: list[str]


def pack_domains(manifest: dict[str, Any]) -> set[str]:
    return set(manifest.get("domains") or ([manifest["domainKey"]] if manifest.get("domainKey") else []))


def collect_packs(packs: list[JobPackRow], domain_key: str, chosen_by_user: bool = False) -> ActivePacks:
    names: list[str] = []
    instructions: list[str] = []
    for pack in packs:
        manifest = pack.manifest_json if isinstance(pack.manifest_json, dict) else {}
        domains = pack_domains(manifest)
        if domains and not chosen_by_user and domains.isdisjoint({ALL, domain_key}):
            continue
        names.append(pack.name)
        # Installed packs once called their rules playbookRules.
        rules = manifest.get("rules") or manifest.get("playbookRules") or []
        instructions += [f"[{pack.name}] {item}" for item in [*rules, *(manifest.get("prompts") or [])]]
    return ActivePacks(names, instructions)


async def load_active_packs(
    session: Any, *, owner_id: str, scope: str | None, domain_key: str | None, pack_ids: list[str] | None = None
) -> ActivePacks:
    """Packs of the workspace owner. Without a scope only the packs made for everything apply."""
    stmt = (
        select(JobPackRow)
        .where(
            JobPackRow.owner_id == owner_id,
            JobPackRow.enabled.is_(True),
            JobPackRow.scope.in_([ALL, scope] if scope else [ALL]),
        )
        .order_by(JobPackRow.created_at, JobPackRow.id)
    )
    if pack_ids:
        stmt = stmt.where(JobPackRow.id.in_(pack_ids))
    packs = list((await session.execute(stmt)).scalars())
    return collect_packs(packs, (domain_key or "general").strip().lower(), chosen_by_user=bool(pack_ids))
