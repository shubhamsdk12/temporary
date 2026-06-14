"""Test fixtures and configuration."""

from __future__ import annotations

import asyncio
import os
import uuid
from typing import AsyncGenerator, Generator, List
from unittest.mock import AsyncMock

import pytest
import pytest_asyncio
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.ai.provider import AIMessage, AIProvider, AIResponse
from app.config import Settings

# ---------------------------------------------------------------------------
# Use SQLite for tests (no PostgreSQL required)
# ---------------------------------------------------------------------------

os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test.db"
os.environ["GROQ_API_KEY"] = "test-key-not-real"
os.environ["APP_ENV"] = "testing"


# ---------------------------------------------------------------------------
# Mock AI Provider
# ---------------------------------------------------------------------------

class MockAIProvider(AIProvider):
    """
    Deterministic AI provider for testing.

    Returns predictable responses so tests are reproducible.
    """

    def __init__(self) -> None:
        self._call_count = 0

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.3,
        max_tokens: int = 4000,
    ) -> AIResponse:
        self._call_count += 1

        # Determine which module based on prompt content
        content = self._generate_mock_response(user_prompt)

        return AIResponse(
            content=content,
            model="mock-model-v1",
            input_tokens=len(system_prompt.split()) + len(user_prompt.split()),
            output_tokens=len(content.split()),
            total_tokens=len(system_prompt.split()) + len(user_prompt.split()) + len(content.split()),
            latency_ms=42,
            finish_reason="stop",
        )

    async def generate_with_history(
        self,
        system_prompt: str,
        messages: List[AIMessage],
        temperature: float = 0.5,
        max_tokens: int = 4000,
    ) -> AIResponse:
        self._call_count += 1
        last_message = messages[-1].content if messages else ""
        return AIResponse(
            content=f"Based on the analysis findings, {last_message[:100]}. "
                    "The evidence indicates potential banking fraud indicators "
                    "including SMS access and credential harvesting capabilities.",
            model="mock-model-v1",
            input_tokens=100,
            output_tokens=30,
            total_tokens=130,
            latency_ms=35,
            finish_reason="stop",
        )

    async def health_check(self) -> bool:
        return True

    def _generate_mock_response(self, prompt: str) -> str:
        """Generate module-specific mock responses."""
        prompt_lower = prompt.lower()

        if "executive summary" in prompt_lower:
            return (
                "The analyzed APK 'SBI_Rewards.apk' exhibits characteristics commonly "
                "associated with banking malware. The application demonstrates SMS access "
                "capabilities, suspicious network communication, and accessibility abuse "
                "indicators that may facilitate credential theft and unauthorized financial "
                "transactions. The risk score of 92/100 indicates a CRITICAL threat level "
                "requiring immediate investigation by the fraud response team. Customer "
                "accounts associated with this application should be monitored for "
                "unauthorized activity."
            )

        if "technical threat assessment" in prompt_lower or "technical analysis" in prompt_lower:
            return (
                "### 1. Application Overview\n"
                "APK: SBI_Rewards.apk | Package: com.fake.sbi | Self-signed certificate.\n\n"
                "### 2. Permission Analysis\n"
                "READ_SMS, SEND_SMS: Enables OTP interception.\n"
                "BIND_ACCESSIBILITY_SERVICE: Enables screen reading and automated actions.\n\n"
                "### 3. Runtime Behavior\n"
                "SMS access: DETECTED | Overlay: DETECTED | Network activity: DETECTED\n\n"
                "### 4. Network Indicators\n"
                "reward-sbi.xyz — suspicious domain mimicking SBI.\n"
                "185.123.45.67 — external IP communication detected."
            )

        if "risk assessment" in prompt_lower or "risk explanation" in prompt_lower:
            return (
                "### Risk Score: 92/100 — CRITICAL\n\n"
                "### Primary Risk Contributors\n"
                "1. **Accessibility Abuse** — highest risk factor\n"
                "2. **OTP Interception** — SMS permissions combined with SMS access\n"
                "3. **Credential Harvesting** — overlay detection with credential indicators\n"
                "4. **Suspicious Network** — communication with mimicking domain"
            )

        if "fraud impact" in prompt_lower or "banking fraud" in prompt_lower:
            return (
                "### OTP Theft Risk: HIGH\n"
                "SMS access and OTP theft indicators are detected.\n\n"
                "### Credential Theft Risk: HIGH\n"
                "Credential harvesting and overlay attacks detected.\n\n"
                "### Account Takeover Risk: HIGH\n"
                "Combination of OTP and credential theft creates high ATO risk."
            )

        if "attack chain" in prompt_lower:
            return (
                "Step 1: User installs malicious APK\n↓\n"
                "Step 2: Accessibility permission granted\n↓\n"
                "Step 3: Credentials harvested via overlay\n↓\n"
                "Step 4: OTP intercepted via SMS access\n↓\n"
                "Step 5: Data exfiltrated to reward-sbi.xyz\n\n"
                '```json\n'
                '{"attack_chain": ['
                '{"step_number": 1, "action": "Installation", "description": "User installs malicious APK", "evidence": "APK identified as com.fake.sbi"},'
                '{"step_number": 2, "action": "Permission Escalation", "description": "Accessibility permission granted", "evidence": "BIND_ACCESSIBILITY_SERVICE permission"},'
                '{"step_number": 3, "action": "Credential Theft", "description": "Credentials harvested via overlay", "evidence": "overlay_detected=true, credential_harvesting=true"},'
                '{"step_number": 4, "action": "OTP Interception", "description": "OTP intercepted via SMS access", "evidence": "READ_SMS, sms_access=true, otp_theft=true"},'
                '{"step_number": 5, "action": "Data Exfiltration", "description": "Data sent to C2 server", "evidence": "network_indicator: reward-sbi.xyz"}'
                '], "total_steps": 5, "final_objective": "Unauthorized financial transaction"}\n'
                '```'
            )

        if "malware behavior" in prompt_lower:
            return (
                "### Credential Theft: DETECTED\n"
                "Credential harvesting indicators present.\n\n"
                "### OTP Theft: DETECTED\n"
                "SMS interception capabilities confirmed.\n\n"
                "### Accessibility Abuse: DETECTED\n"
                "BIND_ACCESSIBILITY_SERVICE permission requested."
            )

        if "recommendation" in prompt_lower:
            return (
                "### [IMMEDIATE] Block APK Hash\n"
                "- **Action**: Block SHA-256 hash across all systems\n"
                "- **Rationale**: Confirmed malicious APK\n\n"
                "### [IMMEDIATE] Blacklist Domain\n"
                "- **Action**: Block reward-sbi.xyz\n"
                "- **Rationale**: Identified C2/phishing domain\n\n"
                "### [HIGH] Monitor Customer Accounts\n"
                "- **Action**: Enhanced monitoring for affected customers"
            )

        if "investigation report" in prompt_lower:
            return "# Full Investigation Report\n\nCompiled report with all sections."

        if "chat" in prompt_lower or "analyst" in prompt_lower:
            return (
                "Based on the analysis findings, the APK exhibits multiple indicators "
                "of banking malware. The evidence shows SMS access capability (sms_access=true) "
                "combined with OTP theft indicators, suggesting the ability to intercept "
                "one-time passwords used for transaction authentication."
            )

        return "Mock AI response for testing purposes."


# ---------------------------------------------------------------------------
# Sample analysis input
# ---------------------------------------------------------------------------

SAMPLE_ANALYSIS = {
    "apk_name": "SBI_Rewards.apk",
    "package_name": "com.fake.sbi",
    "sha256": "a" * 64,
    "risk_score": 92,
    "severity": "CRITICAL",
    "permissions": [
        "READ_SMS", "SEND_SMS", "READ_CONTACTS", "BIND_ACCESSIBILITY_SERVICE"
    ],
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


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

@pytest.fixture(scope="session")
def event_loop():
    """Create an event loop for the test session."""
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
def mock_ai_provider() -> MockAIProvider:
    """Return a deterministic mock AI provider."""
    return MockAIProvider()


@pytest.fixture
def sample_analysis() -> dict:
    """Return sample APK analysis data."""
    return SAMPLE_ANALYSIS.copy()


@pytest.fixture
def test_settings() -> Settings:
    """Return test settings."""
    return Settings(
        groq_api_key="test-key",
        database_url="sqlite+aiosqlite:///./test.db",
        app_env="testing",
    )
