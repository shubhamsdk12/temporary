"""Tests for report generation service."""

import pytest
import pytest_asyncio

from app.ai.prompt_manager import PromptManager
from app.db.base import Base
from app.config import Settings
from app.schemas.analysis_input import APKAnalysisInput
from app.models.report import ReportStatus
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
from tests.conftest import MockAIProvider, SAMPLE_ANALYSIS
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

import app.models  # noqa: F401


class TestReportServiceModules:
    """Tests for individual report generation modules."""

    @pytest.fixture
    def service(self):
        return ReportService(
            ai_provider=MockAIProvider(),
            prompt_manager=PromptManager(),
            settings=Settings(
                groq_api_key="test",
                database_url="sqlite+aiosqlite:///./test.db",
                app_env="testing",
            ),
        )

    @pytest.fixture
    def analysis(self):
        return APKAnalysisInput(**SAMPLE_ANALYSIS)

    @pytest_asyncio.fixture
    async def db_session(self, tmp_path):
        db_path = tmp_path / "report_service.db"
        engine = create_async_engine(f"sqlite+aiosqlite:///{db_path.as_posix()}")
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        session_factory = async_sessionmaker(engine, expire_on_commit=False)
        async with session_factory() as session:
            yield session
        await engine.dispose()

    @pytest.mark.asyncio
    async def test_executive_summary(self, service, analysis):
        """Module 1: Should generate a non-technical executive summary."""
        result = await service.generate_executive_summary(analysis)
        assert isinstance(result, ExecutiveSummaryResponse)
        assert len(result.summary) > 50
        assert result.apk_name == "SBI_Rewards.apk"
        assert result.risk_score == 92

    @pytest.mark.asyncio
    async def test_technical_assessment(self, service, analysis):
        """Module 2: Should generate detailed technical analysis."""
        result = await service.generate_technical_assessment(analysis)
        assert isinstance(result, TechnicalAssessmentResponse)
        assert len(result.assessment) > 50
        assert result.apk_name == "SBI_Rewards.apk"

    @pytest.mark.asyncio
    async def test_risk_explanation(self, service, analysis):
        """Module 3: Should explain the risk score."""
        result = await service.generate_risk_explanation(analysis)
        assert isinstance(result, RiskExplanationResponse)
        assert len(result.explanation) > 50
        assert result.risk_score == 92

    @pytest.mark.asyncio
    async def test_fraud_impact(self, service, analysis):
        """Module 4: Should assess banking fraud impact."""
        result = await service.generate_fraud_impact(analysis)
        assert isinstance(result, FraudImpactResponse)
        assert len(result.impact_assessment) > 50

    @pytest.mark.asyncio
    async def test_attack_chain(self, service, analysis):
        """Module 5: Should reconstruct attack chain with steps."""
        result = await service.generate_attack_chain(analysis)
        assert isinstance(result, AttackChainResponse)
        assert len(result.attack_chain_text) > 50
        # Mock provider includes JSON block
        assert len(result.attack_chain_steps) > 0
        assert result.attack_chain_steps[0].step_number == 1

    @pytest.mark.asyncio
    async def test_malware_behavior(self, service, analysis):
        """Module 6: Should generate malware behavior summary."""
        result = await service.generate_malware_behavior(analysis)
        assert isinstance(result, MalwareBehaviorResponse)
        assert len(result.summary) > 50

    @pytest.mark.asyncio
    async def test_recommendations(self, service, analysis):
        """Module 7: Should generate actionable recommendations."""
        result = await service.generate_recommendations(analysis)
        assert isinstance(result, RecommendationsResponse)
        assert len(result.recommendations_text) > 50

    @pytest.mark.asyncio
    async def test_generate_full_report_avoids_extra_compilation_call(self, service, analysis, db_session):
        """Full report generation should complete without a second LLM compilation pass."""
        report = await service.generate_full_report(analysis, db_session)

        assert report.status == ReportStatus.COMPLETED
        assert service._ai._call_count == 7
        assert report.full_report_markdown is not None
        assert "## 8. Analyst Notes" in report.full_report_markdown
        assert "Attack Chain JSON" in report.full_report_markdown


class TestAttackChainParsing:
    """Tests for attack chain JSON extraction."""

    def test_parse_valid_json_block(self):
        """Should extract JSON from markdown code block."""
        raw = (
            'Some text\n```json\n'
            '{"attack_chain": [{"step_number": 1, "action": "Install", '
            '"description": "User installs APK", "evidence": "APK found"}]}\n'
            '```\nMore text'
        )
        result = ReportService._parse_attack_chain_json(raw)
        assert result is not None
        assert "attack_chain" in result
        assert len(result["attack_chain"]) == 1

    def test_parse_no_json(self):
        """Should return None when no JSON is found."""
        result = ReportService._parse_attack_chain_json("Just plain text with no JSON.")
        assert result is None

    def test_parse_invalid_json(self):
        """Should return None for malformed JSON."""
        raw = '```json\n{invalid json here}\n```'
        result = ReportService._parse_attack_chain_json(raw)
        assert result is None
