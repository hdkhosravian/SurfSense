"""lib/domain-profiles/stage-prompts.json gives the interface the same stage prompts as the backend.

After changing a prompt in domain_profiles/presets.py, refresh it:
cd backend && UPDATE_STAGE_PROMPTS=1 uv run pytest tests/test_interface_prompts.py
"""

from __future__ import annotations

import json
import os
from pathlib import Path

import pytest

from domain_profiles.presets import BUILTIN_DOMAIN_PROFILES, DEFAULT_STAGE_PROMPTS, PROMPT_STAGE_DEFINITIONS

PROMPTS_FILE = Path(__file__).parents[2] / "lib" / "domain-profiles" / "stage-prompts.json"


@pytest.mark.skipif(not PROMPTS_FILE.parent.is_dir(), reason="the interface is not in this checkout")
def test_the_interface_shows_the_prompts_that_the_backend_uses():
    prompts = {
        "stages": PROMPT_STAGE_DEFINITIONS,
        "defaults": DEFAULT_STAGE_PROMPTS,
        "domains": {key: profile.get("promptTemplates") or {} for key, profile in BUILTIN_DOMAIN_PROFILES.items()},
    }
    if os.environ.get("UPDATE_STAGE_PROMPTS") == "1":
        PROMPTS_FILE.write_text(json.dumps(prompts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    assert json.loads(PROMPTS_FILE.read_text(encoding="utf-8")) == prompts
