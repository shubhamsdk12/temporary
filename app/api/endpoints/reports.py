"""Report endpoints — full report generation and retrieval."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.prompt_manager import PromptManager
from app.ai.provider import AIProvider
from app.config import Settings
from app.dependencies import get_ai_provider, get_db, get_prompt_manager, get_settings_dep
from app.schemas.analysis_input import APKAnalysisInput
from app.schemas.common import BaseResponse
from app.schemas.report import ReportResponse
from app.services.report_service import ReportService

router = APIRouter(tags=["Reports"])


def _get_report_service(
    ai: AIProvider = Depends(get_ai_provider),
    prompts: PromptManager = Depends(get_prompt_manager),
    settings: Settings = Depends(get_settings_dep),
) -> ReportService:
    return ReportService(ai, prompts, settings)


@router.post(
    "/generate-report",
    response_model=ReportResponse,
    summary="Generate Full Investigation Report",
    description="Generates a complete threat intelligence report with all 8 analysis modules.",
)
async def generate_report(
    analysis: APKAnalysisInput,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> ReportResponse:
    """Generate a comprehensive threat intelligence report from APK analysis findings."""
    report = await service.generate_full_report(analysis, db)
    return ReportResponse.model_validate(report, from_attributes=True)


@router.get(
    "/report/{report_id}",
    response_model=ReportResponse,
    summary="Get Report by ID",
    description="Retrieve a previously generated report.",
)
async def get_report(
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> ReportResponse:
    """Retrieve a stored threat intelligence report by its ID."""
    report = await service.get_report(report_id, db)
    if not report:
        raise HTTPException(status_code=404, detail=f"Report {report_id} not found")
    return ReportResponse.model_validate(report, from_attributes=True)
