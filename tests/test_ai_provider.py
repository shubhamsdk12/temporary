"""Tests for AI provider abstraction."""

import pytest

from app.ai.provider import AIMessage, AIResponse
from tests.conftest import MockAIProvider


class TestMockAIProvider:
    """Tests for the mock AI provider (validates the interface contract)."""

    @pytest.fixture
    def provider(self):
        return MockAIProvider()

    @pytest.mark.asyncio
    async def test_generate_returns_ai_response(self, provider):
        """generate() should return a properly structured AIResponse."""
        response = await provider.generate(
            system_prompt="You are a test assistant.",
            user_prompt="Generate an executive summary for this test.",
        )
        assert isinstance(response, AIResponse)
        assert isinstance(response.content, str)
        assert len(response.content) > 0
        assert response.model == "mock-model-v1"
        assert response.input_tokens > 0
        assert response.output_tokens > 0
        assert response.latency_ms >= 0

    @pytest.mark.asyncio
    async def test_generate_with_history(self, provider):
        """generate_with_history() should handle conversation context."""
        messages = [
            AIMessage(role="user", content="What is OTP theft?"),
            AIMessage(role="assistant", content="OTP theft involves intercepting..."),
            AIMessage(role="user", content="How does this APK do it?"),
        ]
        response = await provider.generate_with_history(
            system_prompt="You are a test assistant.",
            messages=messages,
        )
        assert isinstance(response, AIResponse)
        assert len(response.content) > 0

    @pytest.mark.asyncio
    async def test_health_check(self, provider):
        """health_check() should return True for mock provider."""
        result = await provider.health_check()
        assert result is True

    @pytest.mark.asyncio
    async def test_call_count_tracking(self, provider):
        """Provider should track call count."""
        assert provider._call_count == 0
        await provider.generate("sys", "user")
        assert provider._call_count == 1
        await provider.generate("sys", "user2")
        assert provider._call_count == 2

    @pytest.mark.asyncio
    async def test_module_specific_responses(self, provider):
        """Mock provider should return different responses per module."""
        exec_response = await provider.generate(
            "system", "Generate an Executive Summary for this APK."
        )
        tech_response = await provider.generate(
            "system", "Generate a Technical Threat Assessment for this APK."
        )
        assert exec_response.content != tech_response.content
        assert "executive" in exec_response.content.lower() or "apk" in exec_response.content.lower()


class TestAIResponse:
    """Tests for the AIResponse data class."""

    def test_creation(self):
        """AIResponse should store all fields correctly."""
        response = AIResponse(
            content="Test content",
            model="test-model",
            input_tokens=100,
            output_tokens=50,
            total_tokens=150,
            latency_ms=42,
            finish_reason="stop",
        )
        assert response.content == "Test content"
        assert response.model == "test-model"
        assert response.total_tokens == 150

    def test_defaults(self):
        """AIResponse should have sensible defaults."""
        response = AIResponse(content="Test", model="m")
        assert response.input_tokens == 0
        assert response.output_tokens == 0
        assert response.latency_ms == 0
