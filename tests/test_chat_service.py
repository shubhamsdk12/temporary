"""Tests for chat assistant service."""

import pytest

from app.ai.prompt_manager import PromptManager
from app.config import Settings
from app.schemas.analysis_input import APKAnalysisInput
from app.services.chat_service import ChatService
from tests.conftest import MockAIProvider, SAMPLE_ANALYSIS


class TestChatServiceHelpers:
    """Tests for chat service helper methods."""

    def test_format_evidence(self):
        """_format_evidence should convert stored context back to text."""
        evidence = ChatService._format_evidence(SAMPLE_ANALYSIS)
        assert "SBI_Rewards.apk" in evidence
        assert "com.fake.sbi" in evidence
        assert "92/100" in evidence

    def test_extract_citations_finds_indicators(self):
        """Should extract known indicators from response text."""
        response = (
            "The APK uses READ_SMS permission to intercept OTPs. "
            "Combined with credential_harvesting, this creates significant risk. "
            "The overlay_detected behavior suggests phishing UI attacks."
        )
        citations = ChatService._extract_citations(response)
        assert "READ_SMS" in citations
        assert "credential_harvesting" in citations
        assert "overlay_detected" in citations

    def test_extract_citations_empty_when_no_indicators(self):
        """Should return empty list when no known indicators found."""
        response = "The weather today is sunny and warm."
        citations = ChatService._extract_citations(response)
        assert len(citations) == 0

    def test_extract_citations_case_insensitive(self):
        """Should find indicators regardless of case."""
        response = "The read_sms permission was found in the manifest."
        citations = ChatService._extract_citations(response)
        assert "READ_SMS" in citations
