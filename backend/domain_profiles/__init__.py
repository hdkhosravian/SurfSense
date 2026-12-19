"""Dynamic domain profiles and layered prompt resolution package."""

from .presets import (
    BUILTIN_DOMAIN_PROFILES,
    PROMPT_STAGE_DEFINITIONS,
    get_builtin_profile,
    list_builtin_profiles,
    merge_domain_profile,
)
from .prompt_resolver import (
    PromptResolutionContext,
    ResolvedPrompt,
    render_prompt_template,
    resolve_stage_prompt,
    resolve_workspace_prompts,
)

__all__ = [
    "BUILTIN_DOMAIN_PROFILES",
    "PROMPT_STAGE_DEFINITIONS",
    "PromptResolutionContext",
    "ResolvedPrompt",
    "get_builtin_profile",
    "list_builtin_profiles",
    "merge_domain_profile",
    "render_prompt_template",
    "resolve_stage_prompt",
    "resolve_workspace_prompts",
]
