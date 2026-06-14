"""Export endpoint — PDF report download."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.prompt_manager import PromptManager
from app.ai.provider import AIProvider
from app.config import Settings
from app.dependencies import get_ai_provider, get_db, get_prompt_manager, get_settings_dep
from app.services.export_service import ExportService
from app.services.report_service import ReportService

router = APIRouter(tags=["Export"])


def _get_report_service(
    ai: AIProvider = Depends(get_ai_provider),
    prompts: PromptManager = Depends(get_prompt_manager),
    settings: Settings = Depends(get_settings_dep),
) -> ReportService:
    return ReportService(ai, prompts, settings)


@router.get(
    "/report/{report_id}/pdf",
    summary="Download PDF Report",
    description="Generate and download a PDF version of the investigation report.",
    responses={
        200: {
            "content": {"application/pdf": {}},
            "description": "PDF report file",
        }
    },
)
async def download_pdf(
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
    settings: Settings = Depends(get_settings_dep),
) -> Response:
    """Download the investigation report as a PDF."""
    report = await service.get_report(report_id, db)
    if not report:
        raise HTTPException(status_code=404, detail=f"Report {report_id} not found")

    if report.status.value != "completed":
        raise HTTPException(
            status_code=400,
            detail=f"Report is not complete (status: {report.status.value})",
        )

    export_service = ExportService(settings)
    pdf_bytes = export_service.export_pdf(report)

    filename = f"threat_report_{report.apk_name}_{str(report_id)[:8]}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )


@router.get(
    "/report/{report_id}/json",
    summary="Download JSON Report",
    description="Download the report as structured JSON.",
)
async def download_json(
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
    settings: Settings = Depends(get_settings_dep),
) -> dict:
    """Download the investigation report as JSON."""
    report = await service.get_report(report_id, db)
    if not report:
        raise HTTPException(status_code=404, detail=f"Report {report_id} not found")

    export_service = ExportService(settings)
    return export_service.export_json(report)


@router.get(
    "/report/{report_id}/markdown",
    summary="Download Markdown Report",
    description="Download the report as Markdown text.",
)
async def download_markdown(
    report_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
    settings: Settings = Depends(get_settings_dep),
) -> Response:
    """Download the investigation report as Markdown."""
    report = await service.get_report(report_id, db)
    if not report:
        raise HTTPException(status_code=404, detail=f"Report {report_id} not found")

    export_service = ExportService(settings)
    markdown_content = export_service.export_markdown(report)

    filename = f"threat_report_{report.apk_name}_{str(report_id)[:8]}.md"

    return Response(
        content=markdown_content,
        media_type="text/markdown",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )
