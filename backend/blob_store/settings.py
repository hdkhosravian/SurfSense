"""Environment-injected settings for LocalBlobStore and future S3BlobStore."""

from __future__ import annotations

import os
from collections.abc import Mapping


class BlobStoreSettings:
    def __init__(self, env: Mapping[str, str] = os.environ) -> None:
        self.storage_backend = env.get("STORAGE_BACKEND", "local").strip().lower()
        self.local_root_dir = env.get("BLOB_STORAGE_DIR", "/data/blobs").strip()
        self.s3_bucket = env.get("S3_BUCKET", "").strip()
        self.s3_endpoint_url = env.get("S3_ENDPOINT_URL", "").strip() or None
        self.s3_region = env.get("S3_REGION", "us-east-1").strip()
        self.s3_access_key_id = env.get("S3_ACCESS_KEY_ID", "").strip() or None
        self.s3_secret_access_key = env.get("S3_SECRET_ACCESS_KEY", "").strip() or None
        self.gc_grace_hours = max(1, int(env.get("BLOB_GC_GRACE_HOURS", "24")))
        self.staging_ttl_hours = max(1, int(env.get("BLOB_STAGING_TTL_HOURS", "2")))
