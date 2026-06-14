"""Individual analysis module endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.prompt_manager import PromptManager
from app.ai.provider import AIProvider
from app.config import Settings
from app.dependencies import get_ai_provider, get_db, get_prompt_manager, get_settings_dep
from app.schemas.analysis_input import APKAnalysisInput
from app.schemas.report import (
    AttackChainResponse,
    ExecutiveSummaryResponse,
    FraudImpactResponse,
    MalwareBehaviorResponse,
    RecommendationsResponse,
    RiskExplanationResponse,
    TechnicalAssessmentResponse,
)
from app.services.report_service import ReportService

router = APIRouter(tags=["Analysis Modules"])


def _get_report_service(
    ai: AIProvider = Depends(get_ai_provider),
    prompts: PromptManager = Depends(get_prompt_manager),
    settings: Settings = Depends(get_settings_dep),
) -> ReportService:
    return ReportService(ai, prompts, settings)


@router.post(
    "/executive-summary",
    response_model=ExecutiveSummaryResponse,
    summary="Generate Executive Summary",
    description="Module 1: Non-technical summary for bank executives and risk officers.",
)
async def executive_summary(
    analysis: APKAnalysisInput,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> ExecutiveSummaryResponse:
    return await service.generate_executive_summary(analysis, db)


@router.post(
    "/technical-analysis",
    response_model=TechnicalAssessmentResponse,
    summary="Generate Technical Threat Assessment",
    description="Module 2: Detailed technical analysis for SOC teams.",
)
async def technical_analysis(
    analysis: APKAnalysisInput,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> TechnicalAssessmentResponse:
    return await service.generate_technical_assessment(analysis, db)


@router.post(
    "/risk-explanation",
    response_model=RiskExplanationResponse,
    summary="Generate Risk Explanation",
    description="Module 3: Explainable risk score justification.",
)
async def risk_explanation(
    analysis: APKAnalysisInput,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> RiskExplanationResponse:
    return await service.generate_risk_explanation(analysis, db)


@router.post(
    "/fraud-impact",
    response_model=FraudImpactResponse,
    summary="Generate Banking Fraud Impact Assessment",
    description="Module 4: Banking-specific fraud risk analysis.",
)
async def fraud_impact(
    analysis: APKAnalysisInput,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> FraudImpactResponse:
    return await service.generate_fraud_impact(analysis, db)


@router.post(
    "/attack-chain",
    response_model=AttackChainResponse,
    summary="Generate Attack Chain Reconstruction",
    description="Module 5: Evidence-based attack flow reconstruction.",
)
async def attack_chain(
    analysis: APKAnalysisInput,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> AttackChainResponse:
    return await service.generate_attack_chain(analysis, db)


@router.post(
    "/malware-behavior",
    response_model=MalwareBehaviorResponse,
    summary="Generate Malware Behavior Summary",
    description="Module 6: Categorized malware behavior summary with explanations.",
)
async def malware_behavior(
    analysis: APKAnalysisInput,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> MalwareBehaviorResponse:
    return await service.generate_malware_behavior(analysis, db)


@router.post(
    "/recommendations",
    response_model=RecommendationsResponse,
    summary="Generate Actionable Recommendations",
    description="Module 7: Evidence-tied security recommendations.",
)
async def recommendations(
    analysis: APKAnalysisInput,
    db: AsyncSession = Depends(get_db),
    service: ReportService = Depends(_get_report_service),
) -> RecommendationsResponse:
    return await service.generate_recommendations(analysis, db)

