"""Evaluation API router executing the 10-slice Persian RAG harness and persisting eval_reports."""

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
from security_guard.schemas import ApiModel
from security_guard.validators import validate_safe_id

router = APIRouter(prefix="/eval", tags=["eval"])


class RunEvalBody(ApiModel):
    workspace_id: str | None = None
    profile: str | None = None


@router.post("/run")
async def run_eval(
    body: RunEvalBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Run the 10-slice Persian RAG adversarial evaluation suite and persist report if DB is available."""
    report = await asyncio.to_thread(run_ten_slice_persian_eval)
    ws_id = validate_safe_id(body.workspace_id, "workspace_id") if body.workspace_id else None
    report_id = f"eval_{uuid.uuid4().hex[:16]}"

    pool = getattr(request.app.state, "db_pool", None)
    if pool is not None:
        async with tenant_session(pool.session_factory, user.uid) as session:
            session.add(
                EvalReportRow(
                    id=report_id,
                    owner_id=user.uid,
                    workspace_id=ws_id,
                    overall_score=Decimal(str(report["overallScore"])),
                    passed=bool(report["passed"]),
                    report_json=report,
                )
            )
    return {"id": report_id, "report": {"id": report_id, **report}, **report}


@router.get("/reports")
async def list_eval_reports(
    request: Request,
    limit: int = 20,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="Database is not configured.")
    async with tenant_session(pool.session_factory, user.uid) as session:
        rows = (
            await session.execute(
                select(EvalReportRow)
                .order_by(EvalReportRow.created_at.desc())
                .limit(max(1, min(100, limit)))
            )
        ).scalars().all()
        return {
            "reports": [
                {
                    "id": r.id,
                    "workspaceId": r.workspace_id,
                    "overallScore": float(r.overall_score),
                    "passed": r.passed,
                    "report": r.report_json,
                    "createdAt": r.created_at.isoformat() if r.created_at else None,
                }
                for r in rows
            ]
        }
