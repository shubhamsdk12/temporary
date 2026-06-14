"""Pydantic schemas for report responses."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field

from app.schemas.common import ReportStatusEnum, SeverityLevel


# ---------------------------------------------------------------------------
# Individual module response schemas
# ---------------------------------------------------------------------------

class ExecutiveSummaryResponse(BaseModel):
    """Module 1: Executive Summary."""
    summary: str = Field(..., description="Non-technical executive summary (150-250 words)")
    apk_name: str
    severity: SeverityLevel
    risk_score: int


class TechnicalAssessmentResponse(BaseModel):
    """Module 2: Technical Threat Assessment."""
    assessment: str = Field(..., description="Detailed technical analysis for SOC teams")
    apk_name: str
    severity: SeverityLevel


class RiskExplanationResponse(BaseModel):
    """Module 3: Explainable Risk Assessment."""
    explanation: str = Field(..., description="Risk score justification and contributing factors")
    risk_score: int
    severity: SeverityLevel
    primary_contributors: List[str] = Field(default_factory=list)


class FraudImpactResponse(BaseModel):
    """Module 4: Banking Fraud Impact Assessment."""
    impact_assessment: str = Field(..., description="Banking-specific fraud risk analysis")
    otp_theft_risk: str = "insufficient_evidence"
    credential_theft_risk: str = "insufficient_evidence"
    account_takeover_risk: str = "insufficient_evidence"
    customer_exposure_risk: str = "insufficient_evidence"
    fraud_transaction_risk: str = "insufficient_evidence"


class AttackChainStep(BaseModel):
    """A single step in the reconstructed attack chain."""
    step_number: int
    action: str
    description: str
    evidence: str = ""


class AttackChainResponse(BaseModel):
    """Module 5: Attack Chain Reconstruction."""
    attack_chain_text: str = Field(..., description="Human-readable attack flow")
    attack_chain_steps: List[AttackChainStep] = Field(default_factory=list)


class MalwareBehaviorCategory(BaseModel):
    """A categorized malware behavior finding."""
    category: str
    detected: bool
    explanation: str


class MalwareBehaviorResponse(BaseModel):
    """Module 6: Malware Behavior Summary."""
    summary: str
    categories: List[MalwareBehaviorCategory] = Field(default_factory=list)


class RecommendationItem(BaseModel):
    """A single actionable recommendation."""
    priority: str = Field(..., description="HIGH / MEDIUM / LOW")
    action: str
    rationale: str
    related_finding: str = ""


class RecommendationsResponse(BaseModel):
    """Module 7: Actionable Recommendations."""
    recommendations_text: str
    recommendations: List[RecommendationItem] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Full report schema
# ---------------------------------------------------------------------------

class ReportResponse(BaseModel):
    """Module 8: Complete Investigation Report."""
    id: uuid.UUID
    status: ReportStatusEnum
    apk_name: str
    package_name: str
    sha256: str
    risk_score: int
    severity: SeverityLevel

    executive_summary: Optional[str] = None
    technical_assessment: Optional[str] = None
    risk_explanation: Optional[str] = None
    fraud_impact: Optional[str] = None
    attack_chain_text: Optional[str] = None
    attack_chain_json: Optional[Dict[str, Any]] = None
    malware_behavior: Optional[str] = None
    recommendations: Optional[str] = None
    full_report_markdown: Optional[str] = None

    error_message: Optional[str] = None

    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ReportListItem(BaseModel):
    """Summary item for report listing."""
    id: uuid.UUID
    apk_name: str
    package_name: str
    risk_score: int
    severity: SeverityLevel
    status: ReportStatusEnum
    created_at: datetime

    model_config = {"from_attributes": True}
