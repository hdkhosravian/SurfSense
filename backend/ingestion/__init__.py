"""7-stage checkpointed document ingestion, re-indexing, retry, and embedding probe slice."""

from ingestion.pipeline import run_seven_stage_ingestion
from ingestion.router import router

__all__ = ["router", "run_seven_stage_ingestion"]
