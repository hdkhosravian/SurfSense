"""Drop-in S3-compatible BlobStore (AWS S3, MinIO, Cloudflare R2, ArvanCloud S3)."""

from __future__ import annotations

import hashlib
from collections.abc import AsyncIterator

from blob_store.keys import blob_key_for_tenant, validate_blob_key
from blob_store.protocol import BlobMeta, BlobNotFoundError, BlobStoreError
from blob_store.settings import BlobStoreSettings

_NOT_FOUND_CODES = frozenset({"NoSuchKey", "404", "NotFound"})


def _is_s3_not_found(exc: Exception) -> bool:
    resp = getattr(exc, "response", None)
    if not isinstance(resp, dict):
        return False
    code = str(resp.get("Error", {}).get("Code", ""))
    status = resp.get("ResponseMetadata", {}).get("HTTPStatusCode")
    return code in _NOT_FOUND_CODES or status == 404


class S3BlobStore:
    """Async S3 BlobStore toggled via STORAGE_BACKEND=s3 with zero schema or route changes."""

    driver_name = "s3"

    def __init__(self, settings: BlobStoreSettings) -> None:
        if not settings.s3_bucket:
            raise BlobStoreError("S3_BUCKET must be configured when STORAGE_BACKEND=s3.")
        self._bucket = settings.s3_bucket
        self._endpoint_url = settings.s3_endpoint_url
        self._region = settings.s3_region
        self._access_key_id = settings.s3_access_key_id
        self._secret_access_key = settings.s3_secret_access_key

    def _client_kwargs(self) -> dict[str, object]:
        kwargs: dict[str, object] = {"region_name": self._region}
        if self._endpoint_url:
            kwargs["endpoint_url"] = self._endpoint_url
        if self._access_key_id and self._secret_access_key:
            kwargs["aws_access_key_id"] = self._access_key_id
            kwargs["aws_secret_access_key"] = self._secret_access_key
        return kwargs

    async def put_bytes(
        self,
        *,
        owner_id: str,
        data: bytes,
        mime_type: str,
    ) -> BlobMeta:
        import aioboto3

        digest = hashlib.sha256(data).hexdigest()
        storage_key = blob_key_for_tenant(owner_id, digest)
        session = aioboto3.Session()
        async with session.client("s3", **self._client_kwargs()) as client:
            await client.put_object(
                Bucket=self._bucket,
                Key=storage_key,
                Body=data,
                ContentType=mime_type or "application/octet-stream",
            )
        return BlobMeta(
            storage_driver=self.driver_name,
            storage_key=storage_key,
            content_sha256=digest,
            byte_size=len(data),
            mime_type=mime_type or "application/octet-stream",
        )

    async def get_bytes(self, storage_key: str) -> bytes:
        import aioboto3

        validated = validate_blob_key(storage_key)
        session = aioboto3.Session()
        async with session.client("s3", **self._client_kwargs()) as client:
            try:
                response = await client.get_object(Bucket=self._bucket, Key=validated)
                return await response["Body"].read()
            except Exception as exc:
                if _is_s3_not_found(exc):
                    raise BlobNotFoundError(f"S3 blob not found: {validated}") from exc
                raise BlobStoreError(f"S3 get_object failed for {validated}: {exc}") from exc

    async def get_stream(self, storage_key: str, chunk_size: int = 65536) -> AsyncIterator[bytes]:
        import aioboto3

        validated = validate_blob_key(storage_key)
        session = aioboto3.Session()
        async with session.client("s3", **self._client_kwargs()) as client:
            try:
                response = await client.get_object(Bucket=self._bucket, Key=validated)
            except Exception as exc:
                if _is_s3_not_found(exc):
                    raise BlobNotFoundError(f"S3 blob not found: {validated}") from exc
                raise BlobStoreError(f"S3 get_object stream failed for {validated}: {exc}") from exc
            body = response["Body"]
            while True:
                chunk = await body.read(chunk_size)
                if not chunk:
                    break
                yield chunk

    async def head(self, storage_key: str) -> BlobMeta | None:
        import aioboto3

        validated = validate_blob_key(storage_key)
        session = aioboto3.Session()
        async with session.client("s3", **self._client_kwargs()) as client:
            try:
                meta = await client.head_object(Bucket=self._bucket, Key=validated)
            except Exception as exc:
                if _is_s3_not_found(exc):
                    return None
                raise BlobStoreError(f"S3 head_object failed for {validated}: {exc}") from exc
        digest = validated.rsplit("/", 1)[-1]
        return BlobMeta(
            storage_driver=self.driver_name,
            storage_key=validated,
            content_sha256=digest,
            byte_size=int(meta.get("ContentLength", 0)),
            mime_type=str(meta.get("ContentType", "application/octet-stream")),
        )

    async def delete(self, storage_key: str) -> bool:
        import aioboto3

        validated = validate_blob_key(storage_key)
        session = aioboto3.Session()
        async with session.client("s3", **self._client_kwargs()) as client:
            await client.delete_object(Bucket=self._bucket, Key=validated)
        return True

    async def create_download_handle(self, storage_key: str, expires_seconds: int = 300) -> str:
        import aioboto3

        validated = validate_blob_key(storage_key)
        session = aioboto3.Session()
        async with session.client("s3", **self._client_kwargs()) as client:
            return await client.generate_presigned_url(
                "get_object",
                Params={"Bucket": self._bucket, "Key": validated},
                ExpiresIn=expires_seconds,
            )
