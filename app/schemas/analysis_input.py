"""Pydantic schemas for APK analysis input validation."""

from __future__ import annotations

import re
from typing import Dict, List, Optional

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import SeverityLevel


class DynamicAnalysis(BaseModel):
    """Results from dynamic/runtime analysis."""
    sms_access: bool = False
    clipboard_access: bool = False
    overlay_detected: bool = False
    network_activity: bool = False
    keylogging_detected: bool = False
    screen_capture: bool = False
    device_admin_request: bool = False


class CertificateAnalysis(BaseModel):
    """APK signing certificate analysis."""
    self_signed: bool = False
    expired: bool = False
    issuer: Optional[str] = None
    subject: Optional[str] = None


class MalwareIndicators(BaseModel):
    """Identified malware behavior indicators."""
    otp_theft: bool = False
    credential_harvesting: bool = False
    accessibility_abuse: bool = False
    overlay_attack: bool = False
    data_exfiltration: bool = False
    remote_control: bool = False
    anti_analysis: bool = False


class APKAnalysisInput(BaseModel):
    """
    Structured input from external APK analysis engines.

    This is the contract between the upstream analysis pipeline
    and the AI threat intelligence engine.
    """

    # --- Identification ---
    apk_name: str = Field(..., min_length=1, max_length=512, description="APK filename")
    package_name: str = Field(..., min_length=1, max_length=512, description="Android package name")
    sha256: str = Field(..., min_length=64, max_length=64, description="SHA-256 hash")

    # --- Risk Assessment ---
    risk_score: int = Field(..., ge=0, le=100, description="Overall risk score 0-100")
    severity: SeverityLevel = Field(..., description="Severity classification")

    # --- Permissions ---
    permissions: List[str] = Field(default_factory=list, description="Requested Android permissions")

    # --- Network ---
    network_indicators: List[str] = Field(
        default_factory=list,
        description="Suspicious domains, IPs, URLs",
    )

    # --- Behavioral Analysis ---
    dynamic_analysis: DynamicAnalysis = Field(default_factory=DynamicAnalysis)
    certificate_analysis: CertificateAnalysis = Field(default_factory=CertificateAnalysis)
    malware_indicators: MalwareIndicators = Field(default_factory=MalwareIndicators)

    # --- Optional Extended Data ---
    detected_sdks: List[str] = Field(default_factory=list)
    embedded_urls: List[str] = Field(default_factory=list)
    file_operations: List[str] = Field(default_factory=list)
    additional_metadata: Optional[Dict] = None

    @field_validator("sha256")
    @classmethod
    def validate_sha256(cls, v: str) -> str:
        v = v.strip().lower()
        if not re.match(r"^[a-f0-9]{64}$", v):
            raise ValueError("sha256 must be a valid 64-character hex string")
        return v

    @field_validator("package_name")
    @classmethod
    def validate_package_name(cls, v: str) -> str:
        if not re.match(r"^[a-zA-Z][a-zA-Z0-9_.]*$", v):
            raise ValueError("Invalid Android package name format")
        return v

    def to_evidence_summary(self) -> str:
        """Serialize findings into a structured text block for AI prompts."""
        lines = [
            f"APK Name: {self.apk_name}",
            f"Package Name: {self.package_name}",
            f"SHA-256: {self.sha256}",
            f"Risk Score: {self.risk_score}/100",
            f"Severity: {self.severity.value}",
            "",
            "=== PERMISSIONS ===",
        ]
        if self.permissions:
            for p in self.permissions:
                lines.append(f"  - {p}")
        else:
            lines.append("  No permissions data available.")

        lines.append("")
        lines.append("=== NETWORK INDICATORS ===")
        if self.network_indicators:
            for n in self.network_indicators:
                lines.append(f"  - {n}")
        else:
            lines.append("  No network indicators available.")

        lines.append("")
        lines.append("=== DYNAMIC ANALYSIS ===")
        da = self.dynamic_analysis
        lines.append(f"  SMS Access: {da.sms_access}")
        lines.append(f"  Clipboard Access: {da.clipboard_access}")
        lines.append(f"  Overlay Detected: {da.overlay_detected}")
        lines.append(f"  Network Activity: {da.network_activity}")
        lines.append(f"  Keylogging Detected: {da.keylogging_detected}")
        lines.append(f"  Screen Capture: {da.screen_capture}")
        lines.append(f"  Device Admin Request: {da.device_admin_request}")

        lines.append("")
        lines.append("=== CERTIFICATE ANALYSIS ===")
        ca = self.certificate_analysis
        lines.append(f"  Self-Signed: {ca.self_signed}")
        lines.append(f"  Expired: {ca.expired}")
        if ca.issuer:
            lines.append(f"  Issuer: {ca.issuer}")
        if ca.subject:
            lines.append(f"  Subject: {ca.subject}")

        lines.append("")
        lines.append("=== MALWARE INDICATORS ===")
        mi = self.malware_indicators
        lines.append(f"  OTP Theft: {mi.otp_theft}")
        lines.append(f"  Credential Harvesting: {mi.credential_harvesting}")
        lines.append(f"  Accessibility Abuse: {mi.accessibility_abuse}")
        lines.append(f"  Overlay Attack: {mi.overlay_attack}")
        lines.append(f"  Data Exfiltration: {mi.data_exfiltration}")
        lines.append(f"  Remote Control: {mi.remote_control}")
        lines.append(f"  Anti-Analysis: {mi.anti_analysis}")

        return "\n".join(lines)

    def to_compact_evidence_summary(self) -> str:
        """
        Serialize only observed findings into a compact evidence block.

        This keeps prompts grounded in the same structured evidence while
        avoiding repetitive zero-value fields that inflate token usage.
        """
        lines = [
            f"APK Name: {self.apk_name}",
            f"Package Name: {self.package_name}",
            f"SHA-256: {self.sha256}",
            f"Risk Score: {self.risk_score}/100",
            f"Severity: {self.severity.value}",
        ]

        if self.permissions:
            lines.append(f"Permissions: {', '.join(self.permissions)}")

        if self.network_indicators:
            lines.append(f"Network Indicators: {', '.join(self.network_indicators)}")

        da = self.dynamic_analysis
        runtime_flags = []
        if da.sms_access:
            runtime_flags.append("sms_access=true")
        if da.clipboard_access:
            runtime_flags.append("clipboard_access=true")
        if da.overlay_detected:
            runtime_flags.append("overlay_detected=true")
        if da.network_activity:
            runtime_flags.append("network_activity=true")
        if da.keylogging_detected:
            runtime_flags.append("keylogging_detected=true")
        if da.screen_capture:
            runtime_flags.append("screen_capture=true")
        if da.device_admin_request:
            runtime_flags.append("device_admin_request=true")
        if runtime_flags:
            lines.append(f"Runtime Findings: {', '.join(runtime_flags)}")

        ca = self.certificate_analysis
        cert_flags = []
        if ca.self_signed:
            cert_flags.append("self_signed=true")
        if ca.expired:
            cert_flags.append("expired=true")
        if ca.issuer:
            cert_flags.append(f"issuer={ca.issuer}")
        if ca.subject:
            cert_flags.append(f"subject={ca.subject}")
        if cert_flags:
            lines.append(f"Certificate Findings: {', '.join(cert_flags)}")

        mi = self.malware_indicators
        malware_flags = []
        if mi.otp_theft:
            malware_flags.append("otp_theft=true")
        if mi.credential_harvesting:
            malware_flags.append("credential_harvesting=true")
        if mi.accessibility_abuse:
            malware_flags.append("accessibility_abuse=true")
        if mi.overlay_attack:
            malware_flags.append("overlay_attack=true")
        if mi.data_exfiltration:
            malware_flags.append("data_exfiltration=true")
        if mi.remote_control:
            malware_flags.append("remote_control=true")
        if mi.anti_analysis:
            malware_flags.append("anti_analysis=true")
        if malware_flags:
            lines.append(f"Malware Indicators: {', '.join(malware_flags)}")

        if self.detected_sdks:
            lines.append(f"Detected SDKs: {', '.join(self.detected_sdks)}")
        if self.embedded_urls:
            lines.append(f"Embedded URLs: {', '.join(self.embedded_urls)}")
        if self.file_operations:
            lines.append(f"File Operations: {', '.join(self.file_operations)}")
        if self.additional_metadata:
            lines.append(f"Additional Metadata: {self.additional_metadata}")

        if len(lines) == 5:
            lines.append("Insufficient evidence available.")

        return "\n".join(lines)

    model_config = {"json_schema_extra": {
        "example": {
            "apk_name": "SBI_Rewards.apk",
            "package_name": "com.fake.sbi",
            "sha256": "a" * 64,
            "risk_score": 92,
            "severity": "CRITICAL",
            "permissions": ["READ_SMS", "SEND_SMS", "READ_CONTACTS", "BIND_ACCESSIBILITY_SERVICE"],
            "network_indicators": ["reward-sbi.xyz", "185.123.45.67"],
            "dynamic_analysis": {
                "sms_access": True,
                "clipboard_access": True,
                "overlay_detected": True,
                "network_activity": True,
            },
            "certificate_analysis": {"self_signed": True},
            "malware_indicators": {
                "otp_theft": True,
                "credential_harvesting": True,
                "accessibility_abuse": True,
            },
        }
    }}
