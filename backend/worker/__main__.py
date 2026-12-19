"""Entry point for `python -m worker`: starts the ARQ background worker process."""

from __future__ import annotations

from arq import run_worker

from worker.tasks import WorkerSettings


def main() -> None:
    run_worker(WorkerSettings)


if __name__ == "__main__":
    main()
