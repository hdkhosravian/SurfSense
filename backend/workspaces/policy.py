"""Directory tree hierarchy, descendant expansion, and inherited safety/upload policy engine matching frontend rules."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

MAX_FOLDER_DEPTH = 6
MAX_FOLDERS_PER_WORKSPACE = 100
SYSTEM_MAX_SINGLE_FILE_MB = 50

_FOLDER_ID = re.compile(r"[A-Za-z0-9_\-]{1,128}")
# File extensions under the name the interface and the folder policies use. Rows keep the
# extension itself, because the parsers need it.
_FORMAT_BY_EXTENSION = {
    **{ext: "markdown" for ext in ("md", "txt", "json", "yaml", "yml", "xml", "log", "tsv")},
    **{ext: "image" for ext in ("png", "jpg", "jpeg", "webp", "gif", "bmp", "tif", "tiff")},
    **{ext: "audio" for ext in ("mp3", "wav", "m4a", "ogg")},
    **{"doc": "docx", "xls": "xlsx", "ppt": "pptx", "html": "web", "htm": "web"},
}
_FORMATS = {"pdf", "docx", "xlsx", "pptx", "csv", "epub", "note", "web", *_FORMAT_BY_EXTENSION.values()}


def canonical_format(fmt: str | None) -> str:
    """Return the interface's name for a stored format or file extension."""
    key = (fmt or "").strip().lower()
    return key if key in _FORMATS else _FORMAT_BY_EXTENSION.get(key, "markdown")


@dataclass(frozen=True, slots=True)
class EffectiveFolderPolicy:
    allow_uploads: bool = True
    read_only: bool = False
    prevent_delete: bool = False
    allowed_formats: tuple[str, ...] | None = None
    max_file_size_mb: float | None = None
    max_total_size_mb: float | None = None
    max_files: int | None = None
    default_shared_to_workspaces: bool = True
    inherit_policies_to_children: bool = True
    inherited_from_folder_name: str | None = None


@dataclass(frozen=True, slots=True)
class UploadPolicyDecision:
    allowed: bool
    status: int = 200
    code: str | None = None
    reason: str | None = None
    effective_policy: EffectiveFolderPolicy | None = None


@dataclass(frozen=True, slots=True)
class FolderMutationDecision:
    allowed: bool
    status: int = 200
    code: str | None = None
    reason: str | None = None


def _parent_id(folder: dict[str, Any]) -> str | None:
    raw = folder.get("parentId") if "parentId" in folder else folder.get("parent_id")
    if raw is None:
        return None
    s = str(raw).strip()
    return s or None


def _folder_breadcrumbs(folders: list[dict[str, Any]], folder_id: str | None) -> list[dict[str, Any]]:
    """Return ordered list of folder dicts from root ancestor down to folder_id."""
    if not folder_id:
        return []
    by_id = {str(f.get("id")): f for f in (folders or []) if isinstance(f, dict) and f.get("id")}
    chain: list[dict[str, Any]] = []
    seen: set[str] = set()
    curr: str | None = str(folder_id)
    while curr and curr in by_id and curr not in seen:
        seen.add(curr)
        node = by_id[curr]
        chain.append(node)
        curr = _parent_id(node)
    chain.reverse()
    return chain


def folder_ancestors(folders: list[dict[str, Any]], folder_id: str | None) -> tuple[list[str], str | None]:
    """Return (ancestor_ids excluding self, slash_separated_folder_path) for Qdrant subtree filtering."""
    if not folder_id:
        return [], None
    chain = _folder_breadcrumbs(folders, folder_id)
    if not chain:
        return [], None
    # Preserve immediate-parent-first order for backward compatibility with existing callers/payloads.
    ancestors = [str(node["id"]) for node in reversed(chain[:-1])]
    names = [str(node.get("name") or node["id"]) for node in chain]
    return ancestors, (" / ".join(names) if names else None)


def folder_tree_error(folders: list[Any]) -> str | None:
    """Return why a whole replacement folder list cannot be stored, or None when it is sound."""
    if len(folders) > MAX_FOLDERS_PER_WORKSPACE:
        return f"سقف مجاز تعداد پوشه‌ها ({MAX_FOLDERS_PER_WORKSPACE} پوشه) رعایت نشده است."
    ids: set[str] = set()
    for folder in folders:
        if not isinstance(folder, dict) or not _FOLDER_ID.fullmatch(str(folder.get("id") or "")):
            return "شناسه یکی از پوشه‌ها نامعتبر است."
        if folder["id"] in ids:
            return "شناسه پوشه تکراری است."
        ids.add(folder["id"])
        if not str(folder.get("name") or "").strip() or len(str(folder["name"])) > 120:
            return "نام یکی از پوشه‌ها نامعتبر است."
        if not isinstance(folder.get("policy") or {}, dict):
            return "سیاست یکی از پوشه‌ها نامعتبر است."
    for folder in folders:
        chain = _folder_breadcrumbs(folders, folder["id"])
        top_parent = _parent_id(chain[0])
        if top_parent in {f["id"] for f in chain}:
            return "ساختار پوشه‌ها حلقه دارد."
        if top_parent is not None:
            return "پوشه والد یکی از پوشه‌ها وجود ندارد."
        if len(chain) > MAX_FOLDER_DEPTH:
            return f"حداکثر عمق مجاز پوشه‌بندی ({MAX_FOLDER_DEPTH} سطح) رعایت نشده است."
    return None


def folder_depth(folders: list[dict[str, Any]], folder_id: str | None) -> int:
    if not folder_id:
        return 0
    return len(_folder_breadcrumbs(folders, folder_id))


def subtree_max_relative_depth(folders: list[dict[str, Any]], folder_id: str) -> int:
    """Return max depth of descendants below folder_id (0 if leaf)."""
    children_by_parent: dict[str, list[str]] = {}
    for folder in folders or []:
        if not isinstance(folder, dict):
            continue
        fid = str(folder.get("id") or "").strip()
        pid = _parent_id(folder)
        if fid and pid:
            children_by_parent.setdefault(pid, []).append(fid)

    seen: set[str] = set()

    def _dfs(curr: str) -> int:
        if curr in seen:
            return 0
        seen.add(curr)
        kids = children_by_parent.get(curr) or []
        if not kids:
            return 0
        return 1 + max(_dfs(k) for k in kids)

    return _dfs(folder_id)


def expand_descendant_folder_ids(
    folders: list[dict[str, Any]],
    seed_folder_ids: list[str] | set[str] | tuple[str, ...],
) -> list[str]:
    """Expand folder IDs to include the seed folders plus all nested descendant subfolder IDs."""
    children_by_parent: dict[str, list[str]] = {}
    for folder in folders or []:
        if not isinstance(folder, dict):
            continue
        fid = str(folder.get("id") or "").strip()
        pid = _parent_id(folder)
        if fid and pid:
            children_by_parent.setdefault(pid, []).append(fid)

    visited: set[str] = set()
    stack = [str(fid).strip() for fid in seed_folder_ids if fid and str(fid).strip()]
    while stack:
        current = stack.pop()
        if current in visited:
            continue
        visited.add(current)
        for child_id in children_by_parent.get(current, ()):
            if child_id not in visited:
                stack.append(child_id)
    return sorted(visited)


def _positive_float(val: Any) -> float | None:
    if val is None or val == "":
        return None
    try:
        n = float(val)
    except (TypeError, ValueError):
        return None
    return n if n > 0 else None


def _intersect_formats(
    parent_formats: tuple[str, ...] | None,
    child_formats: tuple[str, ...] | None,
) -> tuple[str, ...] | None:
    if parent_formats is None and child_formats is None:
        return None
    if parent_formats is None:
        return child_formats
    if child_formats is None:
        return parent_formats
    child_set = set(child_formats)
    return tuple(f for f in parent_formats if f in child_set)


def _min_nullable(a: float | None, b: float | None) -> float | None:
    if a is None:
        return b
    if b is None:
        return a
    return min(a, b)


def resolve_effective_folder_policy(
    folders: list[dict[str, Any]],
    folder_id: str | None,
) -> EffectiveFolderPolicy:
    """Resolve effective folder policy by merging ancestor policies where inheritPoliciesToChildren is enabled."""
    if not folder_id:
        return EffectiveFolderPolicy()

    chain = _folder_breadcrumbs(folders, folder_id)
    if not chain:
        return EffectiveFolderPolicy()

    allow_uploads = True
    read_only = False
    prevent_delete = False
    allowed_formats: tuple[str, ...] | None = None
    max_file_size_mb: float | None = None
    max_total_size_mb: float | None = None
    max_files: int | None = None
    default_shared = True
    inherit_to_children = True
    inherited_from: str | None = None

    for idx, node in enumerate(chain):
        is_target = idx == len(chain) - 1
        pol = node.get("policy") if isinstance(node.get("policy"), dict) else {}
        node_inherit = pol.get("inheritPoliciesToChildren") is not False

        if not is_target and not node_inherit:
            continue

        node_allow_uploads = (
            pol["allowUploads"]
            if isinstance(pol.get("allowUploads"), bool)
            else (node.get("allowUploads") is not False)
        )
        node_read_only = pol.get("readOnly") is True
        node_prevent_delete = pol.get("preventDelete") is True
        node_default_shared = pol.get("defaultSharedToWorkspaces") is not False

        if is_target:
            allow_uploads = bool(node_allow_uploads) and not read_only and not node_read_only
            inherit_to_children = node_inherit
        elif node_read_only:
            allow_uploads = False

        if node_read_only:
            if not read_only and not is_target:
                inherited_from = str(node.get("name") or node.get("id") or "")
            read_only = True

        if node_prevent_delete:
            if not prevent_delete and not is_target:
                inherited_from = inherited_from or str(node.get("name") or node.get("id") or "")
            prevent_delete = True

        if not node_default_shared:
            if default_shared and not is_target:
                inherited_from = inherited_from or str(node.get("name") or node.get("id") or "")
            default_shared = False

        raw_fmts = pol.get("allowedFormats")
        node_fmts: tuple[str, ...] | None = None
        if isinstance(raw_fmts, list) and len(raw_fmts) > 0:
            cleaned = tuple(dict.fromkeys(str(x).strip().lower() for x in raw_fmts if str(x).strip()))
            node_fmts = cleaned if cleaned else None
        allowed_formats = _intersect_formats(allowed_formats, node_fmts)

        max_file_size_mb = _min_nullable(max_file_size_mb, _positive_float(pol.get("maxFileSizeMb")))
        max_total_size_mb = _min_nullable(max_total_size_mb, _positive_float(pol.get("maxTotalSizeMb")))

        raw_max_files = _positive_float(pol.get("maxFiles"))
        if raw_max_files is not None:
            mf = max(1, int(raw_max_files))
            max_files = mf if max_files is None else min(max_files, mf)

    return EffectiveFolderPolicy(
        allow_uploads=allow_uploads,
        read_only=read_only,
        prevent_delete=prevent_delete,
        allowed_formats=allowed_formats,
        max_file_size_mb=max_file_size_mb,
        max_total_size_mb=max_total_size_mb,
        max_files=max_files,
        default_shared_to_workspaces=default_shared,
        inherit_policies_to_children=inherit_to_children,
        inherited_from_folder_name=inherited_from,
    )


def evaluate_folder_mutation_policy(
    *,
    folders: list[dict[str, Any]],
    folder_id: str | None,
    action: str,
) -> FolderMutationDecision:
    """Validate whether editing, deleting, or adding children inside a folder is allowed under readOnly & Legal Hold."""
    if not folder_id:
        return FolderMutationDecision(allowed=True)
    by_id = {str(f.get("id")): f for f in (folders or []) if isinstance(f, dict) and f.get("id")}
    folder = by_id.get(str(folder_id))
    if folder is None:
        return FolderMutationDecision(
            allowed=False,
            status=404,
            code="FOLDER_NOT_FOUND",
            reason="پوشه مورد نظر یافت نشد.",
        )

    effective = resolve_effective_folder_policy(folders, folder_id)
    folder_name = str(folder.get("name") or folder_id)
    if effective.read_only:
        inherit_note = (
            f" (به ارث رسیده از پوشه «{effective.inherited_from_folder_name}»)"
            if effective.inherited_from_folder_name
            else ""
        )
        return FolderMutationDecision(
            allowed=False,
            status=403,
            code="DIRECTORY_READ_ONLY",
            reason=f"پوشه «{folder_name}» در حالت فقط‌خواندنی است{inherit_note}.",
        )
    if action == "delete" and effective.prevent_delete:
        inherit_note = (
            f" (به ارث رسیده از پوشه «{effective.inherited_from_folder_name}»)"
            if effective.inherited_from_folder_name
            else ""
        )
        return FolderMutationDecision(
            allowed=False,
            status=403,
            code="LEGAL_HOLD_ACTIVE",
            reason=f"محافظت حذف (Legal Hold) روی پوشه «{folder_name}» فعال است{inherit_note}.",
        )
    return FolderMutationDecision(allowed=True)


def evaluate_upload_policy(
    *,
    folders: list[dict[str, Any]],
    folder_id: str | None,
    file_name: str,
    fmt: str,
    size_bytes: int,
    quota_limit_bytes: int | None = None,
    used_bytes: int = 0,
    existing_docs: list[tuple[str | None, int]] | None = None,
) -> UploadPolicyDecision:
    """Enforce inherited folder policies (readOnly, allowUploads, formats, file size, subtree quotas) and container quota."""
    if quota_limit_bytes is not None and quota_limit_bytes > 0 and used_bytes + size_bytes > quota_limit_bytes:
        return UploadPolicyDecision(
            allowed=False,
            status=413,
            code="QUOTA_EXCEEDED",
            reason="حجم فایل از سقف فضای مجاز کتابخانه فراتر می‌رود.",
        )

    if not folder_id:
        return UploadPolicyDecision(allowed=True, effective_policy=EffectiveFolderPolicy())

    by_id = {str(f.get("id")): f for f in (folders or []) if isinstance(f, dict) and f.get("id")}
    folder = by_id.get(folder_id)
    if folder is None:
        return UploadPolicyDecision(
            allowed=False,
            status=404,
            code="FOLDER_NOT_FOUND",
            reason="پوشه مقصد یافت نشد.",
        )

    effective = resolve_effective_folder_policy(folders, folder_id)
    _, fpath = folder_ancestors(folders, folder_id)
    display_path = fpath or str(folder.get("name") or folder_id)

    if effective.read_only:
        inherit_note = (
            f" (به ارث رسیده از پوشه «{effective.inherited_from_folder_name}»)"
            if effective.inherited_from_folder_name
            else ""
        )
        return UploadPolicyDecision(
            allowed=False,
            status=403,
            code="DIRECTORY_READ_ONLY",
            reason=f"پوشه «{display_path}» در حالت فقط‌خواندنی است{inherit_note}.",
            effective_policy=effective,
        )

    if not effective.allow_uploads:
        return UploadPolicyDecision(
            allowed=False,
            status=403,
            code="DIRECTORY_UPLOAD_DISABLED",
            reason=f"بارگذاری فایل در پوشه «{display_path}» غیرفعال شده است.",
            effective_policy=effective,
        )

    norm_fmt = canonical_format(fmt)
    if effective.allowed_formats is not None and norm_fmt not in {
        canonical_format(allowed) for allowed in effective.allowed_formats
    }:
        allowed_label = "، ".join(f.upper() for f in effective.allowed_formats) if effective.allowed_formats else "هیچ قالبی"
        return UploadPolicyDecision(
            allowed=False,
            status=415,
            code="FORMAT_NOT_ALLOWED",
            reason=f"فرمت «{norm_fmt}» در سیاست پوشه «{display_path}» مجاز نیست. قالب‌های مجاز: {allowed_label}.",
            effective_policy=effective,
        )

    max_mb = (
        min(effective.max_file_size_mb, float(SYSTEM_MAX_SINGLE_FILE_MB))
        if effective.max_file_size_mb is not None
        else float(SYSTEM_MAX_SINGLE_FILE_MB)
    )
    if size_bytes > int(max_mb * 1024 * 1024):
        return UploadPolicyDecision(
            allowed=False,
            status=413,
            code="FILE_TOO_LARGE",
            reason=f"حجم فایل «{file_name}» از سقف {max_mb:g} مگابایت پوشه بیشتر است.",
            effective_policy=effective,
        )

    # Enforce maxFiles and maxTotalSizeMb across target folder and every inheriting ancestor subtree.
    if existing_docs is not None:
        chain = _folder_breadcrumbs(folders, folder_id)
        for idx, node in enumerate(chain):
            is_target = idx == len(chain) - 1
            pol = node.get("policy") if isinstance(node.get("policy"), dict) else {}
            if not is_target and pol.get("inheritPoliciesToChildren") is False:
                continue
            node_id = str(node["id"])
            subtree_ids = set(expand_descendant_folder_ids(folders, [node_id]))
            in_subtree = [sz for fid, sz in existing_docs if fid is not None and fid in subtree_ids]
            node_max_files = _positive_float(pol.get("maxFiles"))
            if node_max_files is not None and len(in_subtree) + 1 > int(node_max_files):
                return UploadPolicyDecision(
                    allowed=False,
                    status=403,
                    code="FOLDER_FILE_LIMIT_EXCEEDED",
                    reason=f"سقف تعداد فایل‌های پوشه «{node.get('name') or node_id}» ({int(node_max_files)} فایل) تکمیل شده است.",
                    effective_policy=effective,
                )
            node_max_total_mb = _positive_float(pol.get("maxTotalSizeMb"))
            if node_max_total_mb is not None:
                subtree_bytes = sum(max(0, int(sz or 0)) for sz in in_subtree)
                if subtree_bytes + size_bytes > int(node_max_total_mb * 1024 * 1024):
                    return UploadPolicyDecision(
                        allowed=False,
                        status=413,
                        code="FOLDER_QUOTA_EXCEEDED",
                        reason=f"ظرفیت مجاز پوشه «{node.get('name') or node_id}» ({node_max_total_mb:g} مگابایت) تکمیل می‌شود.",
                        effective_policy=effective,
                    )

    return UploadPolicyDecision(allowed=True, effective_policy=effective)
