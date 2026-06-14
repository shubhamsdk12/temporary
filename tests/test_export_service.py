"""Tests for export service."""

import pytest

from app.config import Settings
from app.models.report import Report, ReportStatus
from app.services.export_service import ExportService


def _make_report(**overrides) -> Report:
    """Create a Report instance for testing (without DB)."""
    import uuid
    from datetime import datetime, timezone

    defaults = {
        "id": uuid.uuid4(),
        "apk_name": "SBI_Rewards.apk",
        "package_name": "com.fake.sbi",
        "sha256": "a" * 64,
        "risk_score": 92,
        "severity": "CRITICAL",
        "input_data": {},
        "status": ReportStatus.COMPLETED,
        "executive_summary": "This APK is dangerous.",
        "technical_assessment": "Technical details here.",
        "risk_explanation": "Risk score justified by multiple indicators.",
        "fraud_impact": "High banking fraud risk.",
        "attack_chain_text": "Step 1 -> Step 2 -> Step 3",
        "attack_chain_json": {"attack_chain": []},
        "malware_behavior": "Multiple malware behaviors detected.",
        "recommendations": "Block hash, blacklist domain.",
        "full_report_markdown": "# Full Report\n\nAll sections compiled.",
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }
    defaults.update(overrides)
    report = Report.__new__(Report)
    for key, value in defaults.items():
        setattr(report, key, value)
    return report


class TestExportJSON:
    """Tests for JSON export."""

    @pytest.fixture
    def service(self):
        return ExportService(Settings(
            groq_api_key="test",
            database_url="sqlite+aiosqlite:///./test.db",
        ))

    def test_export_json_contains_all_fields(self, service):
        """JSON export should include all report sections."""
        report = _make_report()
        result = service.export_json(report)

        assert result["apk_name"] == "SBI_Rewards.apk"
        assert result["risk_score"] == 92
        assert result["severity"] == "CRITICAL"
        assert "executive_summary" in result["sections"]
        assert "technical_assessment" in result["sections"]
        assert "recommendations" in result["sections"]
        assert result["report_id"] is not None

    def test_export_json_handles_none_sections(self, service):
        """JSON export should handle None sections gracefully."""
        report = _make_report(executive_summary=None, recommendations=None)
        result = service.export_json(report)
        assert result["sections"]["executive_summary"] is None
        assert result["sections"]["recommendations"] is None


class TestExportMarkdown:
    """Tests for Markdown export."""

    @pytest.fixture
    def service(self):
        return ExportService(Settings(
            groq_api_key="test",
            database_url="sqlite+aiosqlite:///./test.db",
        ))

    def test_export_markdown_uses_full_report(self, service):
        """Should use full_report_markdown when available."""
        report = _make_report(full_report_markdown="# Custom Report\n\nContent here.")
        result = service.export_markdown(report)
        assert result == "# Custom Report\n\nContent here."

    def test_export_markdown_assembles_from_sections(self, service):
        """Should assemble from sections when full_report_markdown is None."""
        report = _make_report(full_report_markdown=None)
        result = service.export_markdown(report)

        assert "# APK Threat Intelligence Report" in result
        assert "SBI_Rewards.apk" in result
        assert "92/100" in result
        assert "Executive Summary" in result
        assert "Recommendations" in result

    def test_export_markdown_handles_missing_sections(self, service):
        """Missing sections should show 'Not available.'."""
        report = _make_report(
            full_report_markdown=None,
            executive_summary=None,
        )
        result = service.export_markdown(report)
        assert "_Not available._" in result


class TestExportPDFHtml:
    """Tests for PDF HTML rendering (without WeasyPrint)."""

    @pytest.fixture
    def service(self):
        return ExportService(Settings(
            groq_api_key="test",
            database_url="sqlite+aiosqlite:///./test.db",
            pdf_report_title="Test Report Title",
            pdf_organization="Test Bank",
        ))

    def test_render_pdf_html(self, service):
        """HTML rendering should include all report data."""
        report = _make_report()
        html = service._render_pdf_html(report)

        assert "Test Report Title" in html
        assert "Test Bank" in html
        assert "SBI_Rewards.apk" in html
        assert "com.fake.sbi" in html
        assert "92/100" in html
        assert "CRITICAL" in html
        assert "This APK is dangerous." in html

    def test_render_pdf_html_escapes_html(self, service):
        """HTML content should be escaped to prevent injection."""
        report = _make_report(
            executive_summary='<script>alert("xss")</script>'
        )
        html = service._render_pdf_html(report)
        assert "<script>" not in html
        assert "&lt;script&gt;" in html
