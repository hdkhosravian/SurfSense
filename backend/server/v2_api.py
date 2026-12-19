"""Composes all `/api/v2/*` vertical-slice routers with Native Auth, PostgreSQL, Qdrant, Redis, ARQ, and BlobStore."""

from __future__ import annotations

import logging
import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI

logger = logging.getLogger(__name__)

from access_control.router import router as access_router
from auth.router import router as auth_router
from auth.settings import AuthSettings
from auth.tokens import NativeTokenService
from blob_store.factory import create_blob_store, create_driver_registry
from blob_store.settings import BlobStoreSettings
from connections.router import router as connections_router
from db.engine import create_database_pool
from db.settings import DatabaseSettings
from domain_profiles.router import router as domain_profiles_router
from eval.router import router as eval_router
from global_library.router import router as global_library_router
from ingestion.router import router as ingestion_router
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
from workspaces.router import router as workspaces_router


@asynccontextmanager
async def v2_lifespan(app: FastAPI) -> AsyncIterator[None]:
    auth_settings = AuthSettings()
    app.state.auth_settings = auth_settings
    app.state.token_verifier = NativeTokenService(auth_settings)

    db_settings = DatabaseSettings()
    app.state.db_pool = create_database_pool(db_settings)

    blob_settings = BlobStoreSettings()
    app.state.blob_settings = blob_settings
    app.state.blob_store = create_blob_store(blob_settings)
    app.state.blob_drivers = create_driver_registry(blob_settings)

    qdrant_settings = QdrantSettings()
    app.state.qdrant_settings = qdrant_settings
    qdrant = QdrantVectorStore(qdrant_settings) if qdrant_settings.url else None
    app.state.qdrant = qdrant
    if qdrant is not None:
        try:
            await qdrant.ensure_index_collections(
                embedding_index_id=qdrant_settings.default_index_id,
                dimensions=qdrant_settings.default_dimensions,
                bind_active_aliases=True,
            )
        except Exception as exc:
            logger.warning("Qdrant startup collection initialization failed: %s", exc)

    redis_url = os.environ.get("REDIS_URL", "").strip()
    redis_client = None
    arq_pool = None
    if redis_url:
        try:
            from redis.asyncio import Redis

            redis_client = Redis.from_url(redis_url)
        except Exception as exc:
            logger.warning("Redis connection initialization failed: %s", exc)
            redis_client = None
        try:
            from arq import create_pool
            from arq.connections import RedisSettings

            arq_pool = await create_pool(RedisSettings.from_dsn(redis_url))
        except Exception as exc:
            logger.warning("ARQ worker pool initialization failed: %s", exc)
            arq_pool = None

    app.state.redis_client = redis_client
    app.state.arq_pool = arq_pool
    app.state.rate_limiter = RateLimiter(redis_client=redis_client)

    try:
        yield
    finally:
        if arq_pool is not None:
            await arq_pool.close()
        if redis_client is not None:
            await redis_client.close()
        if qdrant is not None:
            await qdrant.close()
        if app.state.db_pool is not None:
            await app.state.db_pool.close()


_v2_lifespan = v2_lifespan


def v2_api() -> APIRouter:
    """Return the unified `/api/v2` router bundle owning every backend vertical slice."""
    router = APIRouter(prefix="/api/v2")
    router._v2_lifespan = v2_lifespan  # type: ignore[attr-defined]
    router.include_router(auth_router)
    router.include_router(workspaces_router)
    router.include_router(global_library_router)
    router.include_router(ingestion_router)
    router.include_router(research_router)
    router.include_router(studio_router)
    router.include_router(redline_router)
    router.include_router(questionnaires_router)
    router.include_router(transforms_router)
    router.include_router(web_import_router)
    router.include_router(access_router)
    router.include_router(vault_router)
    router.include_router(eval_router)
    router.include_router(connections_router)
    router.include_router(settings_router)
    router.include_router(domain_profiles_router)
    router.include_router(job_packs_router)
    router.include_router(mcp_router)
    return router
