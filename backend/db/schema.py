"""Frontend-parity PostgreSQL 19 SQLAlchemy 2.0 schema (zero over-normalization, zero float vectors)."""

from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Identity,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    # Without this an UPDATE expires `updated_at`, and reading it afterwards is a
    # synchronous query, which an async session refuses.
    __mapper_args__ = {"eager_defaults": True}


# --- 1. Identity, Vault & Immutable Audit ---


class UserRow(Base):
    __tablename__ = "users"

    uid: Mapped[str] = mapped_column(String(128), primary_key=True)
    email: Mapped[str | None] = mapped_column(String(320), nullable=True, unique=True, index=True)
    email_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    display_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    password_hash: Mapped[str | None] = mapped_column(Text, nullable=True)
    system_role: Mapped[str] = mapped_column(String(24), nullable=False, default="member")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    last_auth_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    tokens_valid_after: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class AuthSessionRow(Base):
    __tablename__ = "auth_sessions"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    user_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    token_family_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    refresh_token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    rotated_from_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(String(512), nullable=True)
    ip_address: Mapped[str | None] = mapped_column(String(64), nullable=True)
    auth_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class VaultKeyringRow(Base):
    __tablename__ = "vault_keyrings"

    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), primary_key=True
    )
    # Counts saves, so a browser with an old copy cannot overwrite newer keys.
    version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    # The browser's own record of wrapped keys, stored and returned unchanged.
    record: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class SecurityAuditEventRow(Base):
    __tablename__ = "security_audit_events"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    seq: Mapped[int] = mapped_column(BigInteger, Identity(always=False), nullable=False, index=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    workspace_id: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    actor_uid: Mapped[str] = mapped_column(String(128), nullable=False)
    action: Mapped[str] = mapped_column(String(96), nullable=False)
    severity: Mapped[str] = mapped_column(String(24), nullable=False, default="info")
    details: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    prev_hash: Mapped[str] = mapped_column(String(128), nullable=False)
    entry_hash: Mapped[str] = mapped_column(String(128), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


# --- 2. Per-Tenant Content-Addressed Blob Ledger ---


class StorageBlobRow(Base):
    __tablename__ = "storage_blobs"

    storage_key: Mapped[str] = mapped_column(String(512), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    storage_driver: Mapped[str] = mapped_column(String(16), nullable=False, default="local")
    content_sha256: Mapped[str] = mapped_column(String(64), nullable=False)
    byte_size: Mapped[int] = mapped_column(BigInteger, nullable=False)
    mime_type: Mapped[str] = mapped_column(String(255), nullable=False, default="application/octet-stream")
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="active", index=True)
    orphaned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        CheckConstraint("storage_driver IN ('local', 's3')", name="ck_blob_driver"),
        CheckConstraint("status IN ('active', 'orphan_pending')", name="ck_blob_status"),
        Index("ix_storage_blobs_owner_sha", "owner_id", "content_sha256"),
    )


# --- 3. Containers (Exact Frontend JSONB Parity — Zero Over-Normalization) ---


class WorkspaceRow(Base):
    __tablename__ = "workspaces"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(240), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    domain_key: Mapped[str] = mapped_column(String(64), nullable=False, default="general", index=True)
    domain_profile: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    prompt_config: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    air_gapped: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    vault_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    vault_server_indexing_opt_in: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    folders: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list)
    # Raised on every change of `folders`; a client that replaces the list must send the one it read.
    folders_version: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    scope: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    global_library_policy: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    rag_config: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class GlobalLibraryRow(Base):
    __tablename__ = "global_libraries"

    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), primary_key=True
    )
    quota_limit_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False, default=524_288_000)
    folders: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list)
    folders_version: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    trashed_folders: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


# --- 4. Corpus & Knowledge Graph ---


class DocumentRow(Base):
    __tablename__ = "documents"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    container_type: Mapped[str] = mapped_column(String(24), nullable=False)
    container_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    folder_id: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    folder_path: Mapped[str | None] = mapped_column(Text, nullable=True)
    title: Mapped[str] = mapped_column(String(400), nullable=False)
    format: Mapped[str] = mapped_column(String(32), nullable=False, default="txt")
    size_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)
    storage_driver: Mapped[str | None] = mapped_column(String(16), nullable=True)
    storage_key: Mapped[str | None] = mapped_column(
        String(512), ForeignKey("storage_blobs.storage_key", ondelete="SET NULL"), nullable=True, index=True
    )
    content_sha256: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    raw_text: Mapped[str] = mapped_column(Text, nullable=False, default="")
    summary: Mapped[str] = mapped_column(Text, nullable=False, default="")
    domain_key: Mapped[str] = mapped_column(String(64), nullable=False, default="general")
    subject_ref: Mapped[str] = mapped_column(String(160), nullable=False, default="")
    custom_tags: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list)
    metadata_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    triage_report: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    is_deleted: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, index=True)
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    # Where the document was when it went to the recycle bin; the folder itself may be gone since.
    original_folder_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    original_folder_path: Mapped[str | None] = mapped_column(Text, nullable=True)
    prevent_delete: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    source_url: Mapped[str | None] = mapped_column(String(2048), nullable=True)
    default_shared_to_workspaces: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    is_superseded: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, index=True)
    supersedes_doc_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    superseded_by_doc_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    vector_indexing_state: Mapped[str] = mapped_column(String(32), nullable=False, default="pending")
    is_redacted_for_server: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    __table_args__ = (
        CheckConstraint("container_type IN ('workspace', 'global_library')", name="ck_doc_container"),
        Index("ix_docs_owner_container", "owner_id", "container_type", "container_id"),
    )


class DocumentSectionRow(Base):
    __tablename__ = "document_sections"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    position: Mapped[int] = mapped_column(Integer, nullable=False)
    heading_path: Mapped[str] = mapped_column(Text, nullable=False, default="")
    page_start: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    page_end: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    start_line: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    end_line: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    token_estimate: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    schema_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    extraction_status: Mapped[str] = mapped_column(String(24), nullable=False, default="ready")


class DocumentChunkRow(Base):
    __tablename__ = "document_chunks"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    parent_section_id: Mapped[str | None] = mapped_column(
        String(128), ForeignKey("document_sections.id", ondelete="CASCADE"), nullable=True, index=True
    )
    position: Mapped[int] = mapped_column(Integer, nullable=False)
    heading_path: Mapped[str] = mapped_column(Text, nullable=False, default="")
    page_start: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    page_end: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    start_line: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    end_line: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    is_table: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    llm_context: Mapped[str] = mapped_column(Text, nullable=False, default="")
    metadata_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)


class ExtractedTableRow(Base):
    __tablename__ = "extracted_tables"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    sheet_name: Mapped[str] = mapped_column(String(200), nullable=False, default="Sheet1")
    table_purpose: Mapped[str] = mapped_column(Text, nullable=False, default="")
    # The sheet name, the title and the lines above the table, which say whether it is a balance sheet.
    place: Mapped[str] = mapped_column(Text, nullable=False, default="", server_default="")
    headers: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list)
    column_semantics: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list)
    # Complete table rows kept intact in JSONB — zero 500-row sharding.
    rows: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list)
    footnotes: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list)
    key_takeaways: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list)
    page_number: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    scale_factor: Mapped[Decimal] = mapped_column(Numeric(18, 4), nullable=False, default=Decimal("1"))
    unit_hint: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    currency_hint: Mapped[str] = mapped_column(String(32), nullable=False, default="")
    row_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class ExtractedFactRow(Base):
    __tablename__ = "extracted_facts"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    table_id: Mapped[str | None] = mapped_column(
        String(128), ForeignKey("extracted_tables.id", ondelete="CASCADE"), nullable=True
    )
    row_index: Mapped[int | None] = mapped_column(Integer, nullable=True)
    metric: Mapped[str] = mapped_column(String(240), nullable=False, index=True)
    entity: Mapped[str] = mapped_column(String(240), nullable=False, default="")
    period: Mapped[str] = mapped_column(String(120), nullable=False, default="", index=True)
    numeric_value: Mapped[Decimal] = mapped_column(Numeric(28, 8), nullable=False)
    scale_factor: Mapped[Decimal] = mapped_column(Numeric(18, 4), nullable=False, default=Decimal("1"))
    normalized_value: Mapped[Decimal | None] = mapped_column(Numeric(28, 8), nullable=True)
    raw_value_text: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    iso_date: Mapped[str | None] = mapped_column(String(16), nullable=True)
    chunk_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    unit: Mapped[str] = mapped_column(String(64), nullable=False, default="")
    currency: Mapped[str] = mapped_column(String(32), nullable=False, default="")
    source_quote: Mapped[str] = mapped_column(Text, nullable=False, default="")
    metadata_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    # The ledger: which figure this is. Without `concept` and `period_end` a fact is found by search only.
    concept: Mapped[str] = mapped_column(String(200), nullable=False, default="", server_default="")
    # A branch, product, customer or project; empty for the company as a whole.
    part: Mapped[str] = mapped_column(String(240), nullable=False, default="", server_default="")
    # The period in the table's own words; empty when the table names none.
    stated_period: Mapped[str] = mapped_column(String(120), nullable=False, default="", server_default="")
    # None for a balance on one day.
    period_start: Mapped[date | None] = mapped_column(Date, nullable=True)
    period_end: Mapped[date | None] = mapped_column(Date, nullable=True)
    # Empty follows the register of the document.
    basis: Mapped[str] = mapped_column(String(16), nullable=False, default="", server_default="")
    print_step: Mapped[Decimal | None] = mapped_column(Numeric(28, 8), nullable=True)
    row_role: Mapped[str] = mapped_column(String(12), nullable=False, default="", server_default="")
    column_label: Mapped[str] = mapped_column(String(240), nullable=False, default="", server_default="")
    cell: Mapped[str] = mapped_column(String(16), nullable=False, default="", server_default="")
    check_state: Mapped[str] = mapped_column(String(12), nullable=False, default="unchecked", server_default="unchecked")


class DocumentRegisterRow(Base):
    """What a document is: whose it is, for which period and on which basis. A person can correct every field."""

    __tablename__ = "document_register"

    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), primary_key=True
    )
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    company: Mapped[str] = mapped_column(String(240), nullable=False, default="", server_default="")
    # "consolidated", "separate" or empty when the document does not say.
    basis: Mapped[str] = mapped_column(String(16), nullable=False, default="", server_default="")
    audited: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    issued_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    period_start: Mapped[date | None] = mapped_column(Date, nullable=True)
    period_end: Mapped[date | None] = mapped_column(Date, nullable=True)
    # The last month of the financial year: 12 for Esfand, 6 for Shahrivar.
    year_end_month: Mapped[int] = mapped_column(Integer, nullable=False, default=12, server_default="12")
    # Field name to the words of the document that it was read from.
    evidence: Mapped[dict[str, str]] = mapped_column(JSONB, nullable=False, default=dict, server_default="{}")
    # Fields that a person set. Reading the document again does not change them.
    set_by_person: Mapped[list[str]] = mapped_column(ARRAY(String(40)), nullable=False, default=list, server_default="{}")
    unread_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    unread_cells: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
    # Empty until a model or a person said it. Documents that are not legal texts get "report" or "other" by rule.
    kind: Mapped[str] = mapped_column(String(24), nullable=False, default="", server_default="")
    number: Mapped[str] = mapped_column(String(120), nullable=False, default="", server_default="")
    # `document_register.propose_links.number_key` of the number, so that two ways to write it meet.
    number_key: Mapped[str] = mapped_column(String(160), nullable=False, default="", server_default="")
    parties: Mapped[list[str]] = mapped_column(ARRAY(String(240)), nullable=False, default=list, server_default="{}")
    signed_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    starts_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    ends_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    amount: Mapped[Decimal | None] = mapped_column(Numeric(28, 2), nullable=True)
    currency: Mapped[str] = mapped_column(String(8), nullable=False, default="", server_default="")
    # Fields that the model named without words in the document that hold them.
    refused_fields: Mapped[list[str]] = mapped_column(ARRAY(String(40)), nullable=False, default=list, server_default="{}")
    unread_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    unread_cells: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class DocumentLinkRow(Base):
    """`document_id` changes `changes_id`. Only a link that a person confirmed changes what is in force."""

    __tablename__ = "document_links"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # None: the changed document is not among the files.
    changes_id: Mapped[str | None] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="SET NULL"), nullable=True, index=True
    )
    number: Mapped[str] = mapped_column(String(120), nullable=False, default="", server_default="")
    number_key: Mapped[str] = mapped_column(String(160), nullable=False, default="", server_default="")
    kind: Mapped[str] = mapped_column(String(12), nullable=False)
    clause: Mapped[str] = mapped_column(String(120), nullable=False, default="", server_default="")
    quote: Mapped[str] = mapped_column(Text, nullable=False, default="", server_default="")
    state: Mapped[str] = mapped_column(String(12), nullable=False, default="proposed", server_default="proposed")
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class ConceptAliasRow(Base):
    """A wording that the owner of the documents gave a meaning, such as "فروش داخلی" for operating revenue."""

    __tablename__ = "concept_aliases"

    owner_id: Mapped[str] = mapped_column(String(128), ForeignKey("users.uid", ondelete="CASCADE"), primary_key=True)
    # In the form of `ledger.concepts.name_key`.
    name: Mapped[str] = mapped_column(String(240), primary_key=True)
    concept: Mapped[str] = mapped_column(String(200), nullable=False)


# --- 4b. PostgreSQL Dual-Node Knowledge Graph (HippoRAG 2 + Cross-Reference Graph) ---


class KgEntityRow(Base):
    __tablename__ = "kg_entities"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    container_type: Mapped[str] = mapped_column(String(24), nullable=False, default="workspace")
    container_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    canonical_name: Mapped[str] = mapped_column(String(240), nullable=False)
    normalized_key: Mapped[str] = mapped_column(String(240), nullable=False, index=True)
    entity_type: Mapped[str] = mapped_column(String(64), nullable=False, default="concept")
    aliases: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list)
    domains: Mapped[list[str]] = mapped_column(ARRAY(String(64)), nullable=False, default=list)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class KgEdgeRow(Base):
    __tablename__ = "kg_edges"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_entity_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("kg_entities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    target_entity_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("kg_entities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    relation_type: Mapped[str] = mapped_column(String(120), nullable=False, default="related_to")
    evidence_text: Mapped[str] = mapped_column(Text, nullable=False, default="")
    chunk_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    section_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    valid_from: Mapped[str | None] = mapped_column(String(32), nullable=True)
    valid_to: Mapped[str | None] = mapped_column(String(32), nullable=True)
    weight: Mapped[Decimal] = mapped_column(Numeric(6, 3), nullable=False, default=Decimal("1.000"))


class KgEntityChunkRow(Base):
    __tablename__ = "kg_entity_chunks"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    entity_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("kg_entities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    chunk_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    section_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    mention_count: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    role: Mapped[str] = mapped_column(String(64), nullable=False, default="mention")


class KgCrossRefRow(Base):
    __tablename__ = "kg_cross_refs"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    source_document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_chunk_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    source_section_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    ref_label: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    ref_type: Mapped[str] = mapped_column(String(48), nullable=False, default="clause")
    target_document_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    target_chunk_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    target_section_id: Mapped[str | None] = mapped_column(String(128), nullable=True)


# --- 5. Threads, Studio Artifacts, Redlines, Questionnaires & Eval Reports ---


class ResearchThreadRow(Base):
    __tablename__ = "research_threads"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    workspace_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    title: Mapped[str] = mapped_column(String(320), nullable=False, default="پژوهش جدید")
    # None follows the workspace policy.
    include_global_library: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    # None: not recorded. Row security hides the row from a member who cannot open every source.
    source_doc_ids: Mapped[list[str] | None] = mapped_column(ARRAY(String(128)), nullable=True)
    # Messages kept as JSONB to preserve exact ResearchThread & Vault AAD envelope parity.
    messages: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class StudioArtifactRow(Base):
    __tablename__ = "studio_artifacts"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    workspace_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    kind: Mapped[str] = mapped_column(String(48), nullable=False)
    title: Mapped[str] = mapped_column(String(320), nullable=False)
    payload: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    source_doc_ids: Mapped[list[str]] = mapped_column(ARRAY(String(128)), nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class RedlineClauseRow(Base):
    __tablename__ = "redline_clauses"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    workspace_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    document_id: Mapped[str | None] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="SET NULL"), nullable=True, index=True
    )
    # None: not recorded. Row security hides the row from a member who cannot open every source.
    source_doc_ids: Mapped[list[str] | None] = mapped_column(ARRAY(String(128)), nullable=True)
    clause_title: Mapped[str] = mapped_column(String(320), nullable=False)
    risk_level: Mapped[str] = mapped_column(String(24), nullable=False, default="medium")
    original_text: Mapped[str] = mapped_column(Text, nullable=False)
    proposed_text: Mapped[str] = mapped_column(Text, nullable=False, default="")
    rationale: Mapped[str] = mapped_column(Text, nullable=False, default="")
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="pending")
    metadata_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class QuestionnaireRowModel(Base):
    __tablename__ = "questionnaire_rows"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    workspace_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # None: not recorded. Row security hides the row from a member who cannot open every source.
    source_doc_ids: Mapped[list[str] | None] = mapped_column(ARRAY(String(128)), nullable=True)
    row_number: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    category: Mapped[str] = mapped_column(String(160), nullable=False, default="")
    question: Mapped[str] = mapped_column(Text, nullable=False)
    answer: Mapped[str] = mapped_column(String(64), nullable=False, default="نیاز به بررسی")
    detail: Mapped[str] = mapped_column(Text, nullable=False, default="")
    source_title: Mapped[str] = mapped_column(String(400), nullable=False, default="")
    quote: Mapped[str] = mapped_column(Text, nullable=False, default="")
    confidence: Mapped[str] = mapped_column(String(32), nullable=False, default="متوسط")
    confirmed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    needs_review: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class CalculationRunRow(Base):
    """One calculation with everything needed to repeat it. Amounts are strings, so that JSON keeps every digit."""

    __tablename__ = "calculation_runs"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    workspace_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # None: not recorded. Row security hides the row from a member who cannot open every source.
    source_doc_ids: Mapped[list[str] | None] = mapped_column(ARRAY(String(128)), nullable=True)
    asked_by: Mapped[str] = mapped_column(String(128), nullable=False)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    request: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    status: Mapped[str] = mapped_column(String(16), nullable=False)
    result: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    # The documents that the question could reach, for a replay on the same set.
    document_ids: Mapped[list[str]] = mapped_column(ARRAY(String(128)), nullable=False, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class FullReviewRow(Base):
    """One criterion, checked against every document of a scope."""

    __tablename__ = "full_reviews"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    workspace_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    asked_by: Mapped[str] = mapped_column(String(128), nullable=False)
    criterion: Mapped[str] = mapped_column(Text, nullable=False)
    threshold: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    status: Mapped[str] = mapped_column(String(12), nullable=False, default="running", server_default="running")
    error: Mapped[str | None] = mapped_column(Text, nullable=True)
    heartbeat_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    # Which run owns the review. A stopped run may still wait for its model when the next one starts.
    run_token: Mapped[str] = mapped_column(String(32), nullable=False, default="", server_default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class FullReviewItemRow(Base):
    """What the review found in one document, and what a person decided about it."""

    __tablename__ = "full_review_items"
    __table_args__ = (UniqueConstraint("review_id", "document_id"),)

    id: Mapped[str] = mapped_column(String(256), primary_key=True)
    review_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("full_reviews.id", ondelete="CASCADE"), nullable=False
    )
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False)
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    state: Mapped[str] = mapped_column(String(12), nullable=False, default="pending", server_default="pending")
    # [{"start", "end", "text"}] with the document's own words.
    quotes: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list, server_default="[]")
    note: Mapped[str] = mapped_column(Text, nullable=False, default="", server_default="")
    decision: Mapped[str] = mapped_column(String(16), nullable=False, default="", server_default="")
    decided_by: Mapped[str] = mapped_column(String(128), nullable=False, default="", server_default="")
    sampled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, server_default="false")
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class EvalReportRow(Base):
    __tablename__ = "eval_reports"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    workspace_id: Mapped[str | None] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="SET NULL"), nullable=True, index=True
    )
    overall_score: Mapped[Decimal] = mapped_column(Numeric(6, 2), nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    report_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


# --- 6. Zero-Trust RBAC & Sharing ---


class AccessGrantRow(Base):
    __tablename__ = "access_grants"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    workspace_id: Mapped[str | None] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True, index=True
    )
    target_type: Mapped[str] = mapped_column(String(32), nullable=False)
    target_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    member_uid: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    member_email: Mapped[str | None] = mapped_column(String(320), nullable=True)
    invited_by_uid: Mapped[str | None] = mapped_column(String(128), nullable=True)
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="viewer")
    effect: Mapped[str] = mapped_column(String(16), nullable=False, default="allow")
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="pending", index=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ShareLinkRow(Base):
    __tablename__ = "share_links"

    token_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    id: Mapped[str | None] = mapped_column(String(128), nullable=True, unique=True, index=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    workspace_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    target_type: Mapped[str] = mapped_column(String(32), nullable=False, default="workspace")
    target_id: Mapped[str] = mapped_column(String(128), nullable=False, default="")
    target_label: Mapped[str] = mapped_column(String(240), nullable=False, default="لینک اشتراکی")
    token_preview: Mapped[str] = mapped_column(String(32), nullable=False, default="")
    password_hash: Mapped[str | None] = mapped_column(String(128), nullable=True)
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="viewer")
    max_uses: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    used_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    revoked: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    # A temporary admin's link must not give access that outlives that admin.
    grant_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        CheckConstraint("used_count >= 0 AND used_count <= max_uses", name="ck_share_link_uses"),
    )


class CompiledMemberGateRow(Base):
    __tablename__ = "compiled_member_gates"

    id: Mapped[str] = mapped_column(String(256), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    workspace_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    member_uid: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    # The highest role held anywhere; base_role, folder_roles and document_roles say where it applies.
    role: Mapped[str] = mapped_column(String(32), nullable=False, default="viewer")
    base_role: Mapped[str] = mapped_column(String(32), nullable=False, default="viewer")
    folder_roles: Mapped[dict[str, str]] = mapped_column(JSONB, nullable=False, default=dict)
    document_roles: Mapped[dict[str, str]] = mapped_column(JSONB, nullable=False, default=dict)
    allowed_folder_ids: Mapped[list[str]] = mapped_column(ARRAY(String(128)), nullable=False, default=list)
    denied_folder_ids: Mapped[list[str]] = mapped_column(ARRAY(String(128)), nullable=False, default=list)
    allowed_document_ids: Mapped[list[str]] = mapped_column(ARRAY(String(128)), nullable=False, default=list)
    denied_document_ids: Mapped[list[str]] = mapped_column(ARRAY(String(128)), nullable=False, default=list)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


# --- 7. Embedding Indexes, Checkpointed Ingestion DAG & Vector Sync Outbox ---


class EmbeddingIndexRow(Base):
    __tablename__ = "embedding_indexes"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    model_id: Mapped[str] = mapped_column(String(240), nullable=False)
    runner_kind: Mapped[str] = mapped_column(String(64), nullable=False)
    dimensions: Mapped[int] = mapped_column(Integer, nullable=False)
    cosine_floor: Mapped[Decimal] = mapped_column(Numeric(8, 6), nullable=False, default=Decimal("0.320000"))
    semantic_weight: Mapped[Decimal] = mapped_column(Numeric(6, 4), nullable=False, default=Decimal("0.5800"))
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="active")
    chunks_collection: Mapped[str] = mapped_column(String(200), nullable=False)
    sections_collection: Mapped[str] = mapped_column(String(200), nullable=False)
    tables_collection: Mapped[str] = mapped_column(String(200), nullable=False)
    label: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    base_url: Mapped[str] = mapped_column(String(1024), nullable=False, default="")
    send_dimensions_param: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    query_prefix: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    document_prefix: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    # status is building, active, inactive or failed; search reads only the active one.
    build_total: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    build_done: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    build_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    build_heartbeat_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class IngestionJobRow(Base):
    __tablename__ = "ingestion_jobs"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    document_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True
    )
    stage: Mapped[str] = mapped_column(String(32), nullable=False, default="blob_committed")
    progress_pct: Mapped[int] = mapped_column(Integer, nullable=False, default=10)
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="queued", index=True)
    failed_section_ids: Mapped[list[str]] = mapped_column(ARRAY(String(128)), nullable=False, default=list)
    checkpoint_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class VectorSyncOutboxRow(Base):
    __tablename__ = "vector_sync_outbox"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    operation: Mapped[str] = mapped_column(String(48), nullable=False)
    entity_id: Mapped[str] = mapped_column(String(128), nullable=False)
    payload_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    status: Mapped[str] = mapped_column(String(24), nullable=False, default="pending", index=True)
    attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    next_attempt_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    last_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    processed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


# --- 8. User Model Slots, Egress Allowlist, Job Packs & MCP Servers ---


class UserSettingsRow(Base):
    __tablename__ = "user_settings"

    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), primary_key=True
    )
    selected_models_by_slot: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    model_endpoints: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    preferences: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class EgressHostRuleRow(Base):
    __tablename__ = "egress_host_rules"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    host: Mapped[str] = mapped_column(String(255), nullable=False)
    label: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    category: Mapped[str] = mapped_column(String(48), nullable=False, default="general")
    enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class JobPackRow(Base):
    __tablename__ = "job_packs"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    version: Mapped[str] = mapped_column(String(32), nullable=False, default="1.0.0")
    scope: Mapped[str] = mapped_column(String(32), nullable=False, default="redline")
    enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    manifest_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    storage_key: Mapped[str | None] = mapped_column(String(512), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class McpServerRow(Base):
    __tablename__ = "mcp_servers"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(String(500), nullable=False, default="", server_default="")
    url: Mapped[str] = mapped_column(String(1024), nullable=False)
    transport: Mapped[str] = mapped_column(String(32), nullable=False, default="streamable_http")
    enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    auth_header_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    discovered_tools: Mapped[list[dict[str, Any]]] = mapped_column(JSONB, nullable=False, default=list)
    allowed_tool_names: Mapped[list[str]] = mapped_column(JSONB, nullable=False, default=list)
    health_status: Mapped[str] = mapped_column(String(32), nullable=False, default="unknown")
    last_checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class UserConnectionRow(Base):
    __tablename__ = "user_connections"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    kind: Mapped[str] = mapped_column(String(48), nullable=False, default="openai-compatible")
    base_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="untested")
    enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    models_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


# --- 9. Dynamic Domain Profiles & Layered Prompt Templates ---


class DomainProfileRow(Base):
    __tablename__ = "domain_profiles"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    domain_key: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    english_name: Mapped[str] = mapped_column(String(160), nullable=False, default="")
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    config_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class PromptTemplateRow(Base):
    __tablename__ = "prompt_templates"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(
        String(128), ForeignKey("users.uid", ondelete="CASCADE"), nullable=False, index=True
    )
    workspace_id: Mapped[str | None] = mapped_column(
        String(128), ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True, index=True
    )
    domain_key: Mapped[str] = mapped_column(String(64), nullable=False, default="general")
    stage: Mapped[str] = mapped_column(String(64), nullable=False)
    system_prompt: Mapped[str] = mapped_column(Text, nullable=False, default="")
    user_template: Mapped[str] = mapped_column(Text, nullable=False, default="")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

