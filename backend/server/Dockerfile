# syntax=docker.io/docker/dockerfile:1
# The Lenz Research API and worker. The build context is backend/.

FROM python:3.14-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=8000

WORKDIR /srv/remote

# Dependencies first, so code changes reuse this layer. The lock file gives the versions that the tests ran with.
COPY pyproject.toml uv.lock ./
RUN pip install --no-cache-dir uv \
    && uv export --frozen --no-dev --output-file /tmp/requirements.txt \
    && uv pip install --system --no-cache-dir --require-hashes -r /tmp/requirements.txt

COPY . .
ENV PYTHONPATH=/srv/remote
RUN chmod +x server/entrypoint.sh

# /data/blobs holds uploaded files when STORAGE_BACKEND is local.
RUN useradd --create-home --uid 10001 plugins \
    && mkdir -p /data/blobs && chown -R plugins:plugins /data/blobs
USER plugins

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
    CMD python -c "import os, urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.environ[\"PORT\"]}/health', timeout=4)"
CMD ["server/entrypoint.sh"]
