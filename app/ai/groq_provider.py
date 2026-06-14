"""Groq AI provider implementation using OpenAI-compatible SDK."""

from __future__ import annotations

import logging
import time
from typing import List

from openai import AsyncOpenAI, APIError, RateLimitError, APIConnectionError
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type,
)

from app.ai.provider import AIMessage, AIProvider, AIResponse

logger = logging.getLogger(__name__)


class GroqProvider(AIProvider):
    """
    Groq API integration via OpenAI-compatible endpoint.

    Uses the openai SDK with base_url pointed to Groq's API.
    This makes future migration to OpenAI/Azure/Anthropic trivial —
    just change the base_url and api_key.
    """

    def __init__(
        self,
        api_key: str,
        base_url: str = "https://api.groq.com/openai/v1",
        model: str = "llama-3.3-70b-versatile",
        max_retries: int = 3,
        retry_delay: float = 1.0,
    ) -> None:
        self._model = model
        self._max_retries = max_retries
        self._retry_delay = retry_delay
        self._client = AsyncOpenAI(
            api_key=api_key,
            base_url=base_url,
            max_retries=0,  # We handle retries ourselves via tenacity
        )
        logger.info("GroqProvider initialized: model=%s, base_url=%s", model, base_url)

    def _make_retry_decorator(self):
        """Build a tenacity retry decorator with configured settings."""
        return retry(
            stop=stop_after_attempt(self._max_retries),
            wait=wait_exponential(multiplier=self._retry_delay, min=1, max=30),
            retry=retry_if_exception_type((RateLimitError, APIConnectionError)),
            before_sleep=lambda retry_state: logger.warning(
                "AI request failed (attempt %d/%d), retrying...",
                retry_state.attempt_number,
                self._max_retries,
            ),
        )

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.3,
        max_tokens: int = 4000,
    ) -> AIResponse:
        """Generate a single AI response."""
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        return await self._call_api(messages, temperature, max_tokens)

    async def generate_with_history(
        self,
        system_prompt: str,
        messages: List[AIMessage],
        temperature: float = 0.5,
        max_tokens: int = 4000,
    ) -> AIResponse:
        """Generate a response with full conversation history."""
        formatted_messages = [{"role": "system", "content": system_prompt}]
        for msg in messages:
            formatted_messages.append({"role": msg.role, "content": msg.content})
        return await self._call_api(formatted_messages, temperature, max_tokens)

    async def _call_api(
        self,
        messages: list[dict],
        temperature: float,
        max_tokens: int,
    ) -> AIResponse:
        """Internal API call with retry logic."""
        retry_decorator = self._make_retry_decorator()

        @retry_decorator
        async def _do_call() -> AIResponse:
            start_time = time.monotonic()
            try:
                completion = await self._client.chat.completions.create(
                    model=self._model,
                    messages=messages,
                    temperature=temperature,
                    max_tokens=max_tokens,
                )
                elapsed_ms = int((time.monotonic() - start_time) * 1000)

                choice = completion.choices[0]
                usage = completion.usage

                return AIResponse(
                    content=choice.message.content or "",
                    model=completion.model,
                    input_tokens=usage.prompt_tokens if usage else 0,
                    output_tokens=usage.completion_tokens if usage else 0,
                    total_tokens=usage.total_tokens if usage else 0,
                    latency_ms=elapsed_ms,
                    finish_reason=choice.finish_reason or "",
                )
            except (RateLimitError, APIConnectionError):
                raise  # Let tenacity handle these
            except APIError as e:
                elapsed_ms = int((time.monotonic() - start_time) * 1000)
                logger.error("Groq API error after %dms: %s", elapsed_ms, str(e))
                raise

        return await _do_call()

    async def health_check(self) -> bool:
        """Verify connectivity with a minimal request."""
        try:
            response = await self.generate(
                system_prompt="Respond with OK.",
                user_prompt="Health check.",
                temperature=0.0,
                max_tokens=10,
            )
            return bool(response.content)
        except Exception as e:
            logger.error("Health check failed: %s", str(e))
            return False
