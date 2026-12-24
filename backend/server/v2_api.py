"""Composes all `/api/v2/*` vertical-slice routers with Native Auth, PostgreSQL, Qdrant, Redis, ARQ, and BlobStore."""

from __future__ import annotations

import asyncio
import logging
import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

from fastapi import APIRouter, FastAPI
from sqlalchemy import text

logger = logging.getLogger(__name__)

from access_control.router import router as access_router
from auth.router import router as auth_router
from auth.settings import AuthSettings
from auth.tokens import NativeTokenService
from blob_store.factory import create_blob_store, create_driver_registry
from blob_store.settings import BlobStoreSettings
from calculation.router import router as calculation_router
from connections.router import router as connections_router
from db.engine import create_database_pool
from db.rls import tenant_session
from db.settings import DatabaseSettings
from document_register.router import router as document_register_router
from domain_profiles.router import router as domain_profiles_router
from eval.router import router as eval_router
from full_review.router import router as full_review_router
from full_review.run import stop_reviews_here
from global_library.router import router as global_library_router
from ingestion.index_build import stop_builds_here
from ingestion.index_router import router as index_router
from ingestion.router import router as ingestion_router
from ingestion.router import stop_jobs_here
from job_packs.router import router as job_packs_router
from mcp_hub.router import router as mcp_router
from qdrant_store.client import QdrantVectorStore
from qdrant_store.settings import QdrantSettings
from questionnaires.router import router as questionnaires_router
from redline.router import router as redline_router
from research.router import router as research_router
from security_guard.rate_limit import RateLimiter
from settings_store.router import router as settings_router
from studio.router import router as studio_router
from transforms.router import router as transforms_router
from vault.router import router as vault_router
from web_import.router import router as web_import_router
from worker.in_process import run_maintenance
from worker.queue import connect_queue
from workspaces.router import router as workspaces_router


async def _ensure_dev_user(pool: Any, uid: str) -> None:
    """Without sign-in every row belongs to one local user, and foreign keys need that user to exist."""
    try:
        async with tenant_session(pool.session_factory, uid) as session:
            await session.execute(
                text(
                    "INSERT INTO users (uid, email, email_verified, display_name, system_role, is_active) "
                    "VALUES (:uid, 'dev@lenz.local', true, 'کاربر توسعه محلی', 'admin', true) "
                    "ON CONFLICT DO NOTHING"
                ),
                {"uid": uid},
            )
    except Exception as exc:
        logger.warning("Could not create the local development user: %s", exc)


@asynccontextmanager
async def v2_lifespan(app: FastAPI) -> AsyncIterator[None]:
    auth_settings = AuthSettings()
    app.state.auth_settings = auth_settings
    app.state.token_verifier = NativeTokenService(auth_settings)

    db_settings = DatabaseSettings()
    app.state.db_pool = create_database_pool(db_settings)
    if app.state.db_pool is not None and not auth_settings.require_api_auth:
        await _ensure_dev_user(app.state.db_pool, auth_settings.dev_fallback_uid)

    blob_settings = BlobStoreSettings()
    app.state.blob_settings = blob_settings
    app.state.blob_store = create_blob_store(blob_settings)
    app.state.blob_drivers = create_driver_registry(blob_settings)

    qdrant_settings = QdrantSettings()
    app.state.qdrant_settings = qdrant_settings
    qdrant = QdrantVectorStore(qdrant_settings) if qdrant_settings.url else None
    app.state.qdrant = qdrant
    if qdrant is not None:
        await qdrant.ensure_default_index()

    redis_url = os.environ.get("REDIS_URL", "").strip()
    # One client for the queue, the rate limits and the cache. It connects on first use.
    redis_client = connect_queue(redis_url) if redis_url else None
    app.state.redis_client = redis_client
    app.state.arq_pool = redis_client
    app.state.rate_limiter = RateLimiter(redis_client=redis_client)

    # Without Redis there is no worker, so its periodic work runs here.
    maintenance = None if redis_url else asyncio.create_task(run_maintenance(app.state))

    try:
        yield
    finally:
        if maintenance is not None:
            maintenance.cancel()
            await asyncio.gather(maintenance, return_exceptions=True)
        await stop_builds_here()
        await stop_reviews_here()
        await stop_jobs_here(app.state)
        if redis_client is not None:
            await redis_client.aclose()
        if qdrant is not None:
            await qdrant.close()
        if app.state.db_pool is not None:
            await app.state.db_pool.close()


def v2_api() -> APIRouter:
    """Return the unified `/api/v2` router bundle owning every backend vertical slice."""
    router = APIRouter(prefix="/api/v2")
    router._v2_lifespan = v2_lifespan  # type: ignore[attr-defined]
    router.include_router(auth_router)
    router.include_router(workspaces_router)
    router.include_router(global_library_router)
    router.include_router(ingestion_router)
    router.include_router(index_router)
    router.include_router(research_router)
    router.include_router(calculation_router)
    router.include_router(studio_router)
    router.include_router(redline_router)
    router.include_router(questionnaires_router)
    router.include_router(transforms_router)
    router.include_router(web_import_router)
    router.include_router(access_router)
    router.include_router(vault_router)
    router.include_router(eval_router)
    router.include_router(document_register_router)
    router.include_router(full_review_router)
    router.include_router(connections_router)
    router.include_router(settings_router)
    router.include_router(domain_profiles_router)
    router.include_router(job_packs_router)
    router.include_router(mcp_router)
    return router
