"""Factory selecting LocalBlobStore or S3BlobStore, plus dual-driver reader for live migrations."""

from __future__ import annotations

from blob_store.local import LocalBlobStore
from blob_store.protocol import BlobStore, BlobStoreError
from blob_store.s3 import S3BlobStore
from blob_store.settings import BlobStoreSettings


def create_blob_store(settings: BlobStoreSettings | None = None) -> BlobStore:
    cfg = settings or BlobStoreSettings()
    if cfg.storage_backend == "local":
        return LocalBlobStore(cfg.local_root_dir)
    if cfg.storage_backend == "s3":
        return S3BlobStore(cfg)
    raise BlobStoreError(f"Unsupported STORAGE_BACKEND: {cfg.storage_backend}")


def create_driver_registry(settings: BlobStoreSettings | None = None) -> dict[str, BlobStore]:
    """Return available drivers keyed by storage_driver so rows written before an S3 cutover stay readable."""
    cfg = settings or BlobStoreSettings()
    registry: dict[str, BlobStore] = {"local": LocalBlobStore(cfg.local_root_dir)}
    if cfg.s3_bucket:
        registry["s3"] = S3BlobStore(cfg)
    return registry
