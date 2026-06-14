"""Tests for Pydantic input/output schemas."""

import pytest
from pydantic import ValidationError

from app.schemas.analysis_input import APKAnalysisInput
from app.schemas.common import SeverityLevel
from tests.conftest import SAMPLE_ANALYSIS


class TestAPKAnalysisInput:
    """Tests for APK analysis input validation."""

    def test_valid_input(self, sample_analysis):
        """Valid input should parse without errors."""
        result = APKAnalysisInput(**sample_analysis)
        assert result.apk_name == "SBI_Rewards.apk"
        assert result.package_name == "com.fake.sbi"
        assert result.risk_score == 92
        assert result.severity == SeverityLevel.CRITICAL
        assert len(result.permissions) == 4
        assert result.dynamic_analysis.sms_access is True
        assert result.malware_indicators.otp_theft is True

    def test_sha256_validation_valid(self):
        """Valid SHA-256 hash should pass."""
        data = SAMPLE_ANALYSIS.copy()
        data["sha256"] = "abcdef0123456789" * 4  # 64 hex chars
        result = APKAnalysisInput(**data)
        assert len(result.sha256) == 64

    def test_sha256_validation_invalid(self):
        """Invalid SHA-256 hash should fail."""
        data = SAMPLE_ANALYSIS.copy()
        data["sha256"] = "not-a-valid-hash"
        with pytest.raises(ValidationError) as exc_info:
            APKAnalysisInput(**data)
        assert "sha256" in str(exc_info.value)

    def test_sha256_too_short(self):
        """SHA-256 hash that's too short should fail."""
        data = SAMPLE_ANALYSIS.copy()
        data["sha256"] = "abcdef"
        with pytest.raises(ValidationError):
            APKAnalysisInput(**data)

    def test_risk_score_range(self):
        """Risk score must be 0-100."""
        data = SAMPLE_ANALYSIS.copy()

        data["risk_score"] = 0
        assert APKAnalysisInput(**data).risk_score == 0

        data["risk_score"] = 100
        assert APKAnalysisInput(**data).risk_score == 100

        data["risk_score"] = -1
        with pytest.raises(ValidationError):
            APKAnalysisInput(**data)

        data["risk_score"] = 101
        with pytest.raises(ValidationError):
            APKAnalysisInput(**data)

    def test_severity_enum(self):
        """Severity must be a valid enum value."""
        data = SAMPLE_ANALYSIS.copy()

        for level in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]:
            data["severity"] = level
            result = APKAnalysisInput(**data)
            assert result.severity.value == level

        data["severity"] = "EXTREME"
        with pytest.raises(ValidationError):
            APKAnalysisInput(**data)

    def test_package_name_validation(self):
        """Package name must match Android format."""
        data = SAMPLE_ANALYSIS.copy()

        data["package_name"] = "com.example.app"
        assert APKAnalysisInput(**data).package_name == "com.example.app"

        data["package_name"] = "123invalid"
        with pytest.raises(ValidationError):
            APKAnalysisInput(**data)

    def test_missing_required_fields(self):
        """Missing required fields should raise validation error."""
        with pytest.raises(ValidationError):
            APKAnalysisInput(apk_name="test.apk")  # Missing many required fields

    def test_empty_permissions(self):
        """Empty permissions list is valid."""
        data = SAMPLE_ANALYSIS.copy()
        data["permissions"] = []
        result = APKAnalysisInput(**data)
        assert result.permissions == []

    def test_default_dynamic_analysis(self):
        """Missing dynamic analysis should use defaults (all False)."""
        data = SAMPLE_ANALYSIS.copy()
        del data["dynamic_analysis"]
        result = APKAnalysisInput(**data)
        assert result.dynamic_analysis.sms_access is False
        assert result.dynamic_analysis.overlay_detected is False

    def test_to_evidence_summary(self, sample_analysis):
        """Evidence summary should include all key data."""
        result = APKAnalysisInput(**sample_analysis)
        summary = result.to_evidence_summary()

        assert "SBI_Rewards.apk" in summary
        assert "com.fake.sbi" in summary
        assert "92/100" in summary
        assert "CRITICAL" in summary
        assert "READ_SMS" in summary
        assert "reward-sbi.xyz" in summary
        assert "SMS Access: True" in summary
        assert "OTP Theft: True" in summary

    def test_evidence_summary_no_permissions(self):
        """Evidence summary should handle empty permissions gracefully."""
        data = SAMPLE_ANALYSIS.copy()
        data["permissions"] = []
        data["network_indicators"] = []
        result = APKAnalysisInput(**data)
        summary = result.to_evidence_summary()

        assert "No permissions data available" in summary
        assert "No network indicators available" in summary
