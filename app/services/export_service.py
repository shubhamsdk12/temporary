"""Export service — PDF, Markdown, and JSON report generation."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from app.config import Settings
from app.models.report import Report

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# PDF HTML Template
# ---------------------------------------------------------------------------

PDF_HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>{{title}}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #1a1a2e;
    background: #ffffff;
  }

  /* --- Header --- */
  .report-header {
    background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
    color: #ffffff;
    padding: 40px 50px;
    margin-bottom: 0;
  }
  .report-header h1 {
    font-size: 22pt;
    font-weight: 700;
    margin-bottom: 8px;
    letter-spacing: -0.5px;
  }
  .report-header .org {
    font-size: 10pt;
    font-weight: 300;
    opacity: 0.85;
    text-transform: uppercase;
    letter-spacing: 2px;
  }
  .report-header .meta-bar {
    display: flex;
    gap: 30px;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid rgba(255,255,255,0.2);
    font-size: 9pt;
    font-weight: 400;
  }
  .report-header .meta-bar span {
    opacity: 0.9;
  }
  .report-header .meta-bar strong {
    color: #a78bfa;
  }

  /* --- Severity Badge --- */
  .severity-badge {
    display: inline-block;
    padding: 4px 16px;
    border-radius: 20px;
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  .severity-CRITICAL { background: #dc2626; color: #fff; }
  .severity-HIGH { background: #ea580c; color: #fff; }
  .severity-MEDIUM { background: #d97706; color: #fff; }
  .severity-LOW { background: #16a34a; color: #fff; }

  /* --- Content --- */
  .content {
    padding: 40px 50px;
  }

  /* --- Section --- */
  .section {
    margin-bottom: 32px;
    page-break-inside: avoid;
  }
  .section h2 {
    font-size: 14pt;
    font-weight: 700;
    color: #302b63;
    border-bottom: 2px solid #302b63;
    padding-bottom: 8px;
    margin-bottom: 16px;
  }
  .section h3 {
    font-size: 11pt;
    font-weight: 600;
    color: #4338ca;
    margin-top: 16px;
    margin-bottom: 8px;
  }
  .section-content {
    font-size: 10.5pt;
    line-height: 1.7;
    white-space: pre-wrap;
    word-wrap: break-word;
  }

  /* --- Risk Score Box --- */
  .risk-box {
    background: linear-gradient(135deg, #fef2f2, #fff1f2);
    border: 1px solid #fecaca;
    border-left: 4px solid #dc2626;
    border-radius: 8px;
    padding: 20px 24px;
    margin-bottom: 24px;
  }
  .risk-box .score {
    font-size: 32pt;
    font-weight: 700;
    color: #dc2626;
  }
  .risk-box .label {
    font-size: 10pt;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  /* --- Footer --- */
  .report-footer {
    margin-top: 40px;
    padding: 20px 50px;
    background: #f8f9fa;
    border-top: 1px solid #e5e7eb;
    font-size: 8pt;
    color: #6b7280;
    text-align: center;
  }

  /* --- Print --- */
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .section { page-break-inside: avoid; }
  }
</style>
</head>
<body>

<div class="report-header">
  <div class="org">{{organization}}</div>
  <h1>{{title}}</h1>
  <div class="meta-bar">
    <span>APK: <strong>{{apk_name}}</strong></span>
    <span>Package: <strong>{{package_name}}</strong></span>
    <span>SHA-256: <strong>{{sha256_short}}</strong></span>
    <span>Date: <strong>{{report_date}}</strong></span>
    <span class="severity-badge severity-{{severity}}">{{severity}}</span>
  </div>
</div>

<div class="content">

  <div class="risk-box">
    <div class="label">Risk Score</div>
    <div class="score">{{risk_score}}/100</div>
  </div>

  <div class="section">
    <h2>1. Executive Summary</h2>
    <div class="section-content">{{executive_summary}}</div>
  </div>

  <div class="section">
    <h2>2. Risk Assessment</h2>
    <div class="section-content">{{risk_explanation}}</div>
  </div>

  <div class="section">
    <h2>3. Technical Findings</h2>
    <div class="section-content">{{technical_assessment}}</div>
  </div>

  <div class="section">
    <h2>4. Behavioral Analysis</h2>
    <div class="section-content">{{malware_behavior}}</div>
  </div>

  <div class="section">
    <h2>5. Banking Fraud Impact</h2>
    <div class="section-content">{{fraud_impact}}</div>
  </div>

  <div class="section">
    <h2>6. Attack Chain</h2>
    <div class="section-content">{{attack_chain}}</div>
  </div>

  <div class="section">
    <h2>7. Recommendations</h2>
    <div class="section-content">{{recommendations}}</div>
  </div>

</div>

<div class="report-footer">
  <p>{{organization}} — Confidential Threat Intelligence Report</p>
  <p>Generated: {{report_date}} | Report ID: {{report_id}}</p>
  <p>This report is auto-generated by the GenAI Threat Intelligence Engine. All findings are based on automated APK analysis.</p>
</div>

</body>
</html>"""


class ExportService:
    """
    Export reports in multiple formats.

    Supports JSON, Markdown, and PDF (via WeasyPrint).
    """

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    # ------------------------------------------------------------------
    # JSON export
    # ------------------------------------------------------------------

    def export_json(self, report: Report) -> Dict[str, Any]:
        """Export report as a JSON-serializable dictionary."""
        return {
            "report_id": str(report.id),
            "apk_name": report.apk_name,
            "package_name": report.package_name,
            "sha256": report.sha256,
            "risk_score": report.risk_score,
            "severity": report.severity,
            "status": report.status.value,
            "sections": {
                "executive_summary": report.executive_summary,
                "technical_assessment": report.technical_assessment,
                "risk_explanation": report.risk_explanation,
                "fraud_impact": report.fraud_impact,
                "attack_chain_text": report.attack_chain_text,
                "attack_chain_json": report.attack_chain_json,
                "malware_behavior": report.malware_behavior,
                "recommendations": report.recommendations,
            },
            "full_report_markdown": report.full_report_markdown,
            "created_at": report.created_at.isoformat() if report.created_at else None,
            "updated_at": report.updated_at.isoformat() if report.updated_at else None,
        }

    # ------------------------------------------------------------------
    # Markdown export
    # ------------------------------------------------------------------

    def export_markdown(self, report: Report) -> str:
        """Export report as formatted Markdown."""
        if report.full_report_markdown:
            return report.full_report_markdown

        # Fallback: assemble from sections
        sections = [
            f"# APK Threat Intelligence Report",
            f"",
            f"**APK:** {report.apk_name}  ",
            f"**Package:** {report.package_name}  ",
            f"**SHA-256:** {report.sha256}  ",
            f"**Risk Score:** {report.risk_score}/100  ",
            f"**Severity:** {report.severity}  ",
            f"**Date:** {report.created_at.strftime('%Y-%m-%d %H:%M UTC') if report.created_at else 'N/A'}  ",
            f"",
            f"---",
            f"",
        ]

        section_map = [
            ("Executive Summary", report.executive_summary),
            ("Risk Assessment", report.risk_explanation),
            ("Technical Findings", report.technical_assessment),
            ("Behavioral Analysis", report.malware_behavior),
            ("Banking Fraud Impact", report.fraud_impact),
            ("Attack Chain", report.attack_chain_text),
            ("Recommendations", report.recommendations),
        ]

        for title, content in section_map:
            sections.append(f"## {title}")
            sections.append("")
            sections.append(content or "_Not available._")
            sections.append("")
            sections.append("---")
            sections.append("")

        return "\n".join(sections)

    # ------------------------------------------------------------------
    # PDF export
    # ------------------------------------------------------------------

    def export_pdf(self, report: Report) -> bytes:
        """
        Export report as PDF bytes.

        Uses WeasyPrint to render an HTML template to PDF.
        """
        try:
            from weasyprint import HTML
        except ImportError:
            logger.error(
                "WeasyPrint is not installed. Install with: pip install weasyprint"
            )
            raise RuntimeError(
                "PDF generation requires WeasyPrint. "
                "Install it with: pip install weasyprint"
            )

        html_content = self._render_pdf_html(report)
        pdf_bytes = HTML(string=html_content).write_pdf()
        logger.info("PDF generated for report %s (%d bytes)", report.id, len(pdf_bytes))
        return pdf_bytes

    def _render_pdf_html(self, report: Report) -> str:
        """Render the PDF HTML template with report data."""
        report_date = (
            report.created_at.strftime("%Y-%m-%d %H:%M UTC")
            if report.created_at
            else datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
        )

        def _escape(text: Optional[str]) -> str:
            if not text:
                return "<em>Not available.</em>"
            # Basic HTML escaping, preserve line breaks
            return (
                text.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\n", "<br>\n")
            )

        html = PDF_HTML_TEMPLATE
        replacements = {
            "{{title}}": self._settings.pdf_report_title,
            "{{organization}}": self._settings.pdf_organization,
            "{{apk_name}}": report.apk_name,
            "{{package_name}}": report.package_name,
            "{{sha256_short}}": report.sha256[:16] + "...",
            "{{report_date}}": report_date,
            "{{severity}}": report.severity,
            "{{risk_score}}": str(report.risk_score),
            "{{report_id}}": str(report.id),
            "{{executive_summary}}": _escape(report.executive_summary),
            "{{risk_explanation}}": _escape(report.risk_explanation),
            "{{technical_assessment}}": _escape(report.technical_assessment),
            "{{malware_behavior}}": _escape(report.malware_behavior),
            "{{fraud_impact}}": _escape(report.fraud_impact),
            "{{attack_chain}}": _escape(report.attack_chain_text),
            "{{recommendations}}": _escape(report.recommendations),
        }
        for placeholder, value in replacements.items():
            html = html.replace(placeholder, value)

        return html
