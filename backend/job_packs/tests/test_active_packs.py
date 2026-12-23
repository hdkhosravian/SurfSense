from db.schema import JobPackRow
from job_packs.active_packs import collect_packs


def _pack(name: str, **manifest) -> JobPackRow:
    return JobPackRow(id=name, owner_id="u", name=name, scope="all", enabled=True, manifest_json=manifest)


def test_every_rule_and_prompt_of_a_pack_applies():
    packs = collect_packs([_pack("p", rules=[f"r{i}" for i in range(30)], prompts=[f"q{i}" for i in range(9)])], "legal")
    assert len(packs.instructions) == 39
    assert packs.instructions[-1] == "[p] q8"


def test_a_pack_for_another_domain_applies_only_when_the_user_picks_it():
    pack = _pack("p", domains=["financial"], rules=["r"])
    assert collect_packs([pack], "general").names == []
    assert collect_packs([pack], "general", chosen_by_user=True).names == ["p"]
