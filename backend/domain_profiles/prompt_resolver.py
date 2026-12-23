"""Layered, injection-safe dynamic prompt template resolver.

Resolution precedence (highest to lowest):
1. Explicit per-request override
2. Workspace prompt_config override
3. Persisted PromptTemplateRow (workspace-scoped, then tenant-scoped)
4. Workspace/Custom domain_profile promptTemplates
5. Built-in domain preset promptTemplates
6. Global DEFAULT_STAGE_PROMPTS
"""

from __future__ import annotations

from dataclasses import dataclass, field
import re
from typing import Any

from .presets import (
    DEFAULT_STAGE_PROMPTS,
    PROMPT_STAGE_DEFINITIONS,
    merge_domain_profile,
)

# Single-pass {{variable}} matcher prevents nested/recursive template expansion.
_VAR_PATTERN = re.compile(r"\{\{\s*([a-zA-Z0-9_]+)\s*\}\}")

VALID_PROMPT_STAGES: frozenset[str] = frozenset(
    item["stage"] for item in PROMPT_STAGE_DEFINITIONS
)


@dataclass
class PromptResolutionContext:
    workspace_name: str = "فضای کاری"
    domain_key: str = "general"
    domain_profile: dict[str, Any] = field(default_factory=dict)
    workspace_prompt_config: dict[str, Any] = field(default_factory=dict)
    db_templates: dict[str, dict[str, Any]] = field(default_factory=dict)
    request_overrides: dict[str, dict[str, str]] = field(default_factory=dict)
    active_pack_rules: list[str] = field(default_factory=list)
    language: str = "فارسی"


@dataclass
class ResolvedPrompt:
    stage: str
    source: str
    system_template: str
    user_template: str
    system_rendered: str
    user_rendered: str
    variables: dict[str, str]
    version: int = 1


def render_prompt_template(template: str, variables: dict[str, Any]) -> str:
    """Safely substitute allowlisted {{var}} placeholders in a single pass."""
    if not template:
        return ""

    def _replace(match: re.Match[str]) -> str:
        key = match.group(1)
        if key not in variables:
            return ""
        raw = variables[key]
        if raw is None:
            return ""
        if isinstance(raw, (list, tuple)):
            return "، ".join(str(item) for item in raw if item is not None)
        return str(raw)

    rendered = _VAR_PATTERN.sub(_replace, template)
    # Collapse excessive blank lines produced by empty optional placeholders.
    return re.sub(r"\n{3,}", "\n\n", rendered).strip()


def build_base_variables(
    ctx: PromptResolutionContext,
    runtime_vars: dict[str, Any] | None = None,
) -> dict[str, str]:
    """Assemble standard domain + workspace variables merged with runtime stage values."""
    profile = merge_domain_profile(ctx.domain_key, ctx.domain_profile)
    terminology = profile.get("terminology") or []
    entity_types = profile.get("entityTypes") or []
    sensitivity_flags = profile.get("sensitivityFlags") or []
    metric_keywords = profile.get("metricKeywords") or []
    review_criteria = profile.get("reviewCriteria") or []

    criteria_lines = "\n".join(f"- {item}" for item in review_criteria if item)
    rules_lines = ""
    if ctx.active_pack_rules:
        rules_lines = "قوانین و دستورالعمل‌های فعال بسته کاری:\n" + "\n".join(
            f"- {rule}" for rule in ctx.active_pack_rules if rule
        )

    variables: dict[str, str] = {
        "workspace_name": ctx.workspace_name or "فضای کاری",
        "domain_key": str(profile.get("domainKey") or ctx.domain_key or "general"),
        "domain_name": str(profile.get("name") or "پژوهش عمومی"),
        "domain_description": str(profile.get("description") or ""),
        "persona": str(profile.get("persona") or "پژوهشگر ارشد"),
        "terminology": "، ".join(str(x) for x in terminology),
        "entity_types": ", ".join(str(x) for x in entity_types),
        "sensitivity_flags": ", ".join(str(x) for x in sensitivity_flags),
        "metric_keywords": "، ".join(str(x) for x in metric_keywords),
        "review_criteria": criteria_lines,
        "safety_notice": str(profile.get("safetyNotice") or ""),
        "active_rules": rules_lines,
        "language": ctx.language or "فارسی",
        # The atelier names the output it makes; a preview of the prompt shows this.
        "artifact_label": "خروجی کارگاه",
    }

    if runtime_vars:
        for k, v in runtime_vars.items():
            if v is None:
                variables[k] = ""
            elif isinstance(v, (list, tuple)):
                variables[k] = "، ".join(str(item) for item in v if item is not None)
            else:
                variables[k] = str(v)

    return variables


def resolve_stage_prompt(
    stage: str,
    ctx: PromptResolutionContext,
    runtime_vars: dict[str, Any] | None = None,
) -> ResolvedPrompt:
    """Resolve the active template for a pipeline stage across all precedence layers."""
    stage_key = stage.strip().lower()
    if stage_key not in VALID_PROMPT_STAGES:
        stage_key = "research_system"

    profile = merge_domain_profile(ctx.domain_key, ctx.domain_profile)
    base_default = DEFAULT_STAGE_PROMPTS.get(stage_key, {"system": "", "user": ""})

    system_tpl = base_default.get("system", "")
    user_tpl = base_default.get("user", "")
    source = "system_default"
    version = 1

    # Layer 5 & 4: Domain preset / workspace custom profile promptTemplates
    profile_prompts = profile.get("promptTemplates") or {}
    if isinstance(profile_prompts.get(stage_key), dict):
        pt = profile_prompts[stage_key]
        if pt.get("system"):
            system_tpl = str(pt["system"])
            source = "domain_preset"
        if pt.get("user"):
            user_tpl = str(pt["user"])
            source = "domain_preset"

    # Layer 3: Persisted DB PromptTemplateRow (tenant or workspace scoped)
    db_entry = ctx.db_templates.get(stage_key)
    if isinstance(db_entry, dict):
        if db_entry.get("systemPrompt"):
            system_tpl = str(db_entry["systemPrompt"])
            source = str(db_entry.get("source") or "db_template")
        if db_entry.get("userTemplate"):
            user_tpl = str(db_entry["userTemplate"])
            source = str(db_entry.get("source") or "db_template")
        version = int(db_entry.get("version") or 1)

    # Layer 2: Workspace prompt_config JSONB override
    ws_prompts = ctx.workspace_prompt_config or {}
    ws_stage = ws_prompts.get(stage_key) if isinstance(ws_prompts, dict) else None
    if isinstance(ws_stage, dict):
        if ws_stage.get("systemPrompt") or ws_stage.get("system"):
            system_tpl = str(ws_stage.get("systemPrompt") or ws_stage.get("system"))
            source = "workspace_override"
        if ws_stage.get("userTemplate") or ws_stage.get("user"):
            user_tpl = str(ws_stage.get("userTemplate") or ws_stage.get("user"))
            source = "workspace_override"

    # Layer 1: Per-request override
    req_stage = ctx.request_overrides.get(stage_key) if ctx.request_overrides else None
    if isinstance(req_stage, dict):
        if req_stage.get("systemPrompt") or req_stage.get("system"):
            system_tpl = str(req_stage.get("systemPrompt") or req_stage.get("system"))
            source = "request_override"
        if req_stage.get("userTemplate") or req_stage.get("user"):
            user_tpl = str(req_stage.get("userTemplate") or req_stage.get("user"))
            source = "request_override"

    variables = build_base_variables(ctx, runtime_vars)
    return ResolvedPrompt(
        stage=stage_key,
        source=source,
        system_template=system_tpl,
        user_template=user_tpl,
        system_rendered=render_prompt_template(system_tpl, variables),
        user_rendered=render_prompt_template(user_tpl, variables),
        variables=variables,
        version=version,
    )


def resolve_workspace_prompts(
    ctx: PromptResolutionContext,
    runtime_vars: dict[str, Any] | None = None,
) -> list[dict[str, Any]]:
    """Return every stage definition together with its resolved template and preview."""
    results: list[dict[str, Any]] = []
    for meta in PROMPT_STAGE_DEFINITIONS:
        stage = meta["stage"]
        resolved = resolve_stage_prompt(stage, ctx, runtime_vars)
        results.append(
            {
                "stage": stage,
                "label": meta["label"],
                "description": meta["description"],
                "variables": meta["variables"],
                "source": resolved.source,
                "version": resolved.version,
                "systemPrompt": resolved.system_template,
                "userTemplate": resolved.user_template,
                "systemRendered": resolved.system_rendered,
                "userRendered": resolved.user_rendered,
            }
        )
    return results
