"""The Lenz Research V2 backend: `/health`, `/ready`, security/rate-limit middleware, and `/api/v2/*`."""

from __future__ import annotations

import os
import re
import uuid
from collections.abc import AsyncIterator
from typing import Any
from contextlib import AsyncExitStack, asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.datastructures import Headers, MutableHeaders
from starlette.requests import Request
from starlette.responses import JSONResponse, PlainTextResponse, Response
from starlette.routing import Route
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from blob_store.protocol import BlobNotFoundError
from rag_core.llm_client import LlmClientError
from security_guard.client_address import client_address

# Routes whose bodies may carry passwords, Vault passphrases, or auth tokens.
_REDACTED_PREFIXES = ("/api/v2/",)
_REQ_ID_RE = re.compile(r"^[a-zA-Z0-9_\-.]{1,64}$")
_MAX_JSON_BODY_BYTES = 10 * 1024 * 1024
_LOCAL_ORIGINS = r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"


def _allowed_origins() -> list[str]:
    origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
    raw_extra = os.environ.get("NEXT_FRONTEND_URL", "").strip()
    for part in raw_extra.split(","):
        cleaned = part.strip().rstrip("/")
        if cleaned and cleaned not in origins:
            origins.append(cleaned)
    return origins


def _rate_bucket_for_path(path: str, method: str = "POST") -> tuple[str, int, int] | None:
    """Return (bucket, max_requests, window_seconds) for /api/v2/* routes."""
    if not path.startswith("/api/v2/") or path in {"/api/v2/system/status", "/api/v2/auth/bootstrap-status"}:
        return None
    if path in {
        "/api/v2/auth/login",
        "/api/v2/auth/register",
        "/api/v2/auth/bootstrap-admin",
        "/api/v2/auth/reauth",
        "/api/v2/auth/change-password",
    }:
        return ("auth_sensitive", 15, 60)
    if "/share-links/redeem" in path:
        return ("share_redeem", 15, 60)
    if "/ingestion/upload" in path or "/transforms/" in path or "/job-packs/install" in path:
        return ("heavy_io", 30, 60)
    # Only POST starts a model; reading a list or confirming a row must not use up that budget.
    if method == "POST" and ("/research/" in path or "/studio/" in path or "/redline/" in path or "/questionnaires/" in path or "/mcp/" in path):
        return ("ai_compute", 60, 60)
    return ("api_v2", 180, 60)


async def limit_subject(fastapi_app: Any, scope: Scope, headers: Headers) -> str:
    """Who a request counts against: the signed-in account when its token is valid, otherwise the address.

    An address can be forged where no proxy sets it, and one office shares one. An account is neither.
    """
    verifier = getattr(getattr(fastapi_app, "state", None), "token_verifier", None)
    authorization = headers.get("authorization", "")
    if verifier is not None and authorization[:7].lower() == "bearer ":
        try:
            return f"user:{(await verifier.verify(authorization[7:])).uid}"
        except Exception:
            pass  # an invalid token is refused later; until then it counts against the address
    return client_address(scope, headers)


class _BodyTooLargeError(Exception):
    """Raised when a streaming/chunked JSON request exceeds _MAX_JSON_BODY_BYTES."""


class _SecurityAndRateLimitMiddleware:
    """Pure ASGI middleware for X-Request-ID, chunked-safe body caps, rate limits, and security headers."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = Headers(scope=scope)
        raw_req_id = headers.get("x-request-id", "").strip()
        req_id = raw_req_id if _REQ_ID_RE.match(raw_req_id) else uuid.uuid4().hex[:16]
        scope.setdefault("state", {})["request_id"] = req_id

        path: str = scope.get("path", "")
        method: str = scope.get("method", "GET").upper()
        content_type = headers.get("content-type", "").lower()
        enforce_json_cap = (
            path.startswith("/api/v2/")
            and method in {"POST", "PUT", "PATCH"}
            and not content_type.startswith("multipart/form-data")
        )

        content_len = headers.get("content-length")
        if enforce_json_cap and content_len and content_len.isdigit() and int(content_len) > _MAX_JSON_BODY_BYTES:
            resp = JSONResponse(
                status_code=413,
                content={"detail": "Request JSON body exceeds 10 MB limit."},
                headers={"X-Request-ID": req_id, "Cache-Control": "no-store"},
            )
            await resp(scope, receive, send)
            return

        bucket_spec = _rate_bucket_for_path(path, scope.get("method", "GET"))
        fastapi_app = scope.get("app")
        limiter = getattr(getattr(fastapi_app, "state", None), "rate_limiter", None)
        if bucket_spec is not None and limiter is not None:
            bucket, limit, window_s = bucket_spec
            rate_key = f"{bucket}:{await limit_subject(fastapi_app, scope, headers)}"
            decision = await limiter.check(rate_key, limit=limit, window_seconds=window_s)
            if not decision.allowed:
                resp = JSONResponse(
                    status_code=429,
                    content={"detail": "Rate limit exceeded. Please retry shortly."},
                    headers={
                        "Retry-After": str(decision.retry_after_sec),
                        "X-Request-ID": req_id,
                        "Cache-Control": "no-store",
                    },
                )
                await resp(scope, receive, send)
                return

        bytes_received = 0
        response_started = False

        async def bounded_receive() -> Message:
            nonlocal bytes_received
            message = await receive()
            if enforce_json_cap and message.get("type") == "http.request":
                chunk = message.get("body", b"")
                bytes_received += len(chunk)
                if bytes_received > _MAX_JSON_BODY_BYTES:
                    raise _BodyTooLargeError()
            return message

        async def send_with_headers(message: Message) -> None:
            nonlocal response_started
            if message["type"] == "http.response.start":
                response_started = True
                resp_headers = MutableHeaders(scope=message)
                if "x-request-id" not in resp_headers:
                    resp_headers["X-Request-ID"] = req_id
                if "x-content-type-options" not in resp_headers:
                    resp_headers["X-Content-Type-Options"] = "nosniff"
                if "referrer-policy" not in resp_headers:
                    resp_headers["Referrer-Policy"] = "no-referrer"
                if path.startswith("/api/v2/") and "cache-control" not in resp_headers:
                    resp_headers["Cache-Control"] = "no-store"
            await send(message)

        try:
            await self.app(scope, bounded_receive if enforce_json_cap else receive, send_with_headers)
        except _BodyTooLargeError:
            if not response_started:
                resp = JSONResponse(
                    status_code=413,
                    content={"detail": "Request JSON body exceeds 10 MB limit."},
                    headers={"X-Request-ID": req_id, "Cache-Control": "no-store"},
                )
                await resp(scope, receive, send)


def backend_app(v2_router: APIRouter | None = None) -> FastAPI:
    """Create the clean Lenz Research V2 FastAPI application without legacy license or plugin host bloat."""

    @asynccontextmanager
    async def _combined_lifespan(app: FastAPI) -> AsyncIterator[None]:
        async with AsyncExitStack() as stack:
            if v2_router is not None:
                v2_ls = getattr(v2_router, "_v2_lifespan", None) or getattr(
                    v2_router, "lifespan_context", None
                )
                if v2_ls is not None:
                    await stack.enter_async_context(v2_ls(app))
            yield

    app = FastAPI(
        routes=[Route("/health", _health), Route("/ready", _ready)],
        lifespan=_combined_lifespan,
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )
    if v2_router is not None:
        app.include_router(v2_router)

    app.add_exception_handler(RequestValidationError, _validation_failed)
    app.add_exception_handler(ValueError, _value_error_handler)
    app.add_exception_handler(BlobNotFoundError, _blob_not_found_handler)
    app.add_exception_handler(LlmClientError, _llm_error_handler)

    app.add_middleware(_SecurityAndRateLimitMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=_allowed_origins(),
        allow_origin_regex=_LOCAL_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-ID", "Accept"],
        expose_headers=["Content-Disposition", "X-Request-ID"],
        max_age=86400,
    )
    return app


async def _health(_: Request) -> PlainTextResponse:
    return PlainTextResponse("ok")


async def _ready(request: Request) -> JSONResponse:
    """Deep readiness probe checking PostgreSQL, Qdrant, and Redis connectivity."""
    st = request.app.state
    pool = getattr(st, "db_pool", None)
    pg_ok = await pool.ping() if pool is not None else False

    qdrant = getattr(st, "qdrant", None)
    qdrant_ok = await qdrant.is_healthy() if qdrant is not None else True

    redis_ok = True
    redis_client = getattr(st, "redis_client", None)
    if redis_client is not None:
        try:
            redis_ok = bool(await redis_client.ping())
        except Exception:
            redis_ok = False

    ready = pg_ok and qdrant_ok and redis_ok
    return JSONResponse(
        status_code=200 if ready else 503,
        content={
            "ready": ready,
            "postgres": pg_ok,
            "qdrant": qdrant_ok,
            "redis": redis_ok,
        },
        headers={"Cache-Control": "no-store"},
    )


async def _value_error_handler(request: Request, exc: ValueError) -> JSONResponse:
    req_id = getattr(request.state, "request_id", None)
    return JSONResponse(
        status_code=400,
        content={"detail": str(exc)[:300]},
        headers={"X-Request-ID": req_id} if req_id else None,
    )


async def _blob_not_found_handler(request: Request, exc: BlobNotFoundError) -> JSONResponse:
    req_id = getattr(request.state, "request_id", None)
    return JSONResponse(
        status_code=404,
        content={"detail": str(exc)[:300]},
        headers={"X-Request-ID": req_id} if req_id else None,
    )


async def _llm_error_handler(request: Request, exc: LlmClientError) -> JSONResponse:
    req_id = getattr(request.state, "request_id", None)
    return JSONResponse(
        status_code=502,
        content={"detail": str(exc)[:300]},
        headers={"X-Request-ID": req_id} if req_id else None,
    )


async def _validation_failed(request: Request, exc: RequestValidationError) -> Response:
    """Bodies under /api/v2/ may carry passwords or Vault keys, so never echo raw input."""
    if not request.url.path.startswith(_REDACTED_PREFIXES):
        return await request_validation_exception_handler(request, exc)
    return JSONResponse(
        status_code=422,
        content={
            "detail": [
                {"type": error["type"], "loc": list(error["loc"]), "msg": error["msg"]}
                for error in exc.errors()
            ]
        },
    )
