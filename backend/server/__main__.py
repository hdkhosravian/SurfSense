"""Entrypoint for the Lenz Research V2 FastAPI server (`python -m server`)."""

from __future__ import annotations

import os

import uvicorn

from server.app import backend_app
from server.v2_api import v2_api

uvicorn.run(
    backend_app(v2_api()),
    host="0.0.0.0",
    port=int(os.environ.get("PORT", "8000")),
    # Longer than the frontend keeps an idle connection, or a reused one is closed under it and gives a 502.
    timeout_keep_alive=75,
)
