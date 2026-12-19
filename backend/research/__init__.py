"""Multi-stage hybrid retrieval, exact SQL math, numeric audit, and SSE research vertical slice."""

from __future__ import annotations

from typing import Any

__all__ = ["execute_research_pipeline", "router"]


def __getattr__(name: str) -> Any:
    if name == "execute_research_pipeline":
        from research.orchestrator import execute_research_pipeline

        return execute_research_pipeline
    if name == "router":
        from research.router import router

        return router
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
