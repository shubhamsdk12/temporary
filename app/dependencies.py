"""Dependency injection for FastAPI endpoints."""

from __future__ import annotations

from functools import lru_cache
from typing import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings, get_settings
from app.db.session import async_session_factory
from app.ai.provider import AIProvider
from app.ai.groq_provider import GroqProvider
from app.ai.prompt_manager import PromptManager


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Yield an async database session, auto-closing on exit."""
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


@lru_cache()
def get_ai_provider() -> AIProvider:
    """Cached AI provider singleton."""
    settings = get_settings()
    return GroqProvider(
        api_key=settings.groq_api_key,
        base_url=settings.groq_base_url,
        model=settings.groq_model,
        max_retries=settings.ai_max_retries,
        retry_delay=settings.ai_retry_delay,
    )


@lru_cache()
def get_prompt_manager() -> PromptManager:
    """Cached prompt manager singleton."""
    return PromptManager()


def get_settings_dep() -> Settings:
    """Settings dependency for FastAPI."""
    return get_settings()
