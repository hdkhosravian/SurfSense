"""Environment-injected settings for Qdrant gRPC client and quantization tuning."""

from __future__ import annotations

import os
from collections.abc import Mapping


class QdrantSettings:
    def __init__(self, env: Mapping[str, str] = os.environ) -> None:
        self.url = env.get("QDRANT_URL", "").strip()
        self.grpc_port = int(env.get("QDRANT_GRPC_PORT", "6334"))
        self.prefer_grpc = env.get("QDRANT_PREFER_GRPC", "true").strip().lower() == "true"
        self.api_key = env.get("QDRANT_API_KEY", "").strip() or None
        self.timeout_seconds = float(env.get("QDRANT_TIMEOUT_SECONDS", "15.0"))
        self.default_dimensions = int(env.get("QDRANT_DEFAULT_DIMENSIONS", "768"))
        self.default_index_id = env.get("QDRANT_DEFAULT_INDEX_ID", "default_v1").strip()
