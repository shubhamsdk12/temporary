"""Abstract AI provider interface for model-agnostic integration."""

from __future__ import annotations

import time
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import List, Optional


@dataclass
class AIMessage:
    """A single message in a conversation."""
    role: str  # "system", "user", "assistant"
    content: str


@dataclass
class AIResponse:
    """Structured response from an AI provider."""
    content: str
    model: str
    input_tokens: int = 0
    output_tokens: int = 0
    total_tokens: int = 0
    latency_ms: int = 0
    finish_reason: str = ""


class AIProvider(ABC):
    """
    Abstract base class for AI providers.

    Implementations must handle:
    - API authentication
    - Request formatting
    - Response parsing
    - Retry logic
    - Error handling

    To add a new provider (e.g., OpenAI, Anthropic), subclass this
    and implement `generate()` and `generate_with_history()`.
    """

    @abstractmethod
    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.3,
        max_tokens: int = 4000,
    ) -> AIResponse:
        """
        Generate a single response from a system + user prompt.

        Args:
            system_prompt: The system-level instruction.
            user_prompt: The user's input/question.
            temperature: Sampling temperature (lower = more deterministic).
            max_tokens: Maximum tokens in response.

        Returns:
            AIResponse with content and metadata.
        """
        ...

    @abstractmethod
    async def generate_with_history(
        self,
        system_prompt: str,
        messages: List[AIMessage],
        temperature: float = 0.5,
        max_tokens: int = 4000,
    ) -> AIResponse:
        """
        Generate a response given conversation history.

        Args:
            system_prompt: The system-level instruction.
            messages: Ordered list of conversation messages.
            temperature: Sampling temperature.
            max_tokens: Maximum tokens in response.

        Returns:
            AIResponse with content and metadata.
        """
        ...

    @abstractmethod
    async def health_check(self) -> bool:
        """Verify the provider connection is working."""
        ...
