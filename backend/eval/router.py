"""Run the built-in checks of the Persian pipeline and keep their reports."""

from __future__ import annotations

import asyncio
import uuid
from decimal import Decimal
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select

from auth.dependency import require_user
from auth.protocol import AuthenticatedUser
from db.rls import tenant_session
from db.schema import EvalReportRow
from eval.suite import run_ten_slice_persian_eval

router = APIRouter(prefix="/eval", tags=["eval"])


@router.post("/run")
async def run_eval(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """The checks use fixed examples, so the result does not depend on a workspace or a model."""
    report = await asyncio.to_thread(run_ten_slice_persian_eval)
    report_id = f"eval_{uuid.uuid4().hex[:16]}"

    pool = getattr(request.app.state, "db_pool", None)
    if pool is not None:
        async with tenant_session(pool.session_factory, user.uid) as session:
            session.add(
                EvalReportRow(
                    id=report_id,
                    owner_id=user.uid,
                    overall_score=Decimal(str(report["overallScore"])),
                    passed=bool(report["passed"]),
                    report_json=report,
                )
            )
    return {"id": report_id, "report": {"id": report_id, **report}}


@router.get("/reports")
async def list_eval_reports(
    request: Request,
    limit: int = 20,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه داده در دسترس نیست.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(EvalReportRow)
                .where(EvalReportRow.owner_id == user.uid)
                .order_by(EvalReportRow.created_at.desc())
                .limit(max(1, min(100, limit)))
            )
        ).scalars().all()
        return {
            "reports": [
                {
                    "id": r.id,
                    "overallScore": float(r.overall_score),
                    "passed": r.passed,
                    "report": r.report_json,
                    "createdAt": r.created_at.isoformat() if r.created_at else None,
                }
                for r in rows
            ]
        }
