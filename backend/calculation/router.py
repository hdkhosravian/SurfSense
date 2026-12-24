"""Open a saved calculation and repeat it."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from calculation.record import ENGINE_VERSION, same_result
from calculation.run import load_sources, repeat
from db.rls import tenant_session
from db.schema import CalculationRunRow
from research.scope import resolve_scope
from security_guard.validators import validate_safe_id

router = APIRouter(prefix="/calculations", tags=["calculations"])


def _pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    return pool


async def _run(session: Any, run_id: str) -> CalculationRunRow:
    run = await session.get(CalculationRunRow, validate_safe_id(run_id, "run_id"))
    if run is None:
        raise HTTPException(status_code=404, detail="این محاسبه پیدا نشد.")
    return run


@router.get("/{run_id}")
async def open_calculation(
    run_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_pool(request).session_factory, user.uid) as session:
        run = await _run(session, run_id)
        fact_ids = [i for line in run.result["lines"] for i in line["factIds"]][:500]
        return {
            "id": run.id,
            "question": run.question,
            "request": run.request,
            "result": run.result,
            "sources": await load_sources(session, fact_ids),
            "createdAt": run.created_at.isoformat(),
        }


@router.post("/{run_id}/repeat")
async def repeat_calculation(
    run_id: str, request: Request, user: AuthenticatedUser = Depends(require_user)
) -> dict[str, Any]:
    async with tenant_session(_pool(request).session_factory, user.uid) as session:
        run = await _run(session, run_id)
        scope = await resolve_scope(session, workspace_id=run.workspace_id, uid=user.uid, include_global_library=True)
        now = await repeat(session, scope, run)
        return {
            "same": same_result(run.result, now),
            "result": now,
            "rulesChanged": run.result.get("engineVersion") != ENGINE_VERSION,
        }
