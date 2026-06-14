"""Application configuration loaded from environment variables."""

from __future__ import annotations

import json
from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator


class Settings(BaseSettings):
    """Central configuration for the GenAI Threat Intelligence Engine."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # --- AI Provider (Groq) ---
    groq_api_key: str = ""
    groq_model: str = "llama-3.3-70b-versatile"
    groq_base_url: str = "https://api.groq.com/openai/v1"
    ai_max_retries: int = 3
    ai_retry_delay: float = 1.0
    ai_temperature_report: float = 0.2
    ai_temperature_chat: float = 0.5
    ai_max_tokens: int = 4000
    ai_report_concurrency_limit: int = 2

    # --- Database ---
    database_url: str = "postgresql+asyncpg://genai:genai_secret@localhost:5432/threat_intel"
    database_echo: bool = False

    # --- Application ---
    app_name: str = "GenAI Threat Intelligence Engine"
    app_version: str = "1.0.0"
    app_env: str = "development"
    log_level: str = "INFO"
    cors_origins: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8080",
        "http://localhost:4173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:4173",
    ]

    # --- PDF Report ---
    pdf_report_title: str = "Banking APK Threat Intelligence Report"
    pdf_organization: str = "Bank of India - Cybersecurity Division"

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: str | List[str]) -> List[str]:
        if isinstance(v, str):
            try:
                return json.loads(v)
            except (json.JSONDecodeError, TypeError):
                return [origin.strip() for origin in v.split(",")]
        return v

    @property
    def is_development(self) -> bool:
        return self.app_env == "development"

    @property
    def database_url_sync(self) -> str:
        """Synchronous database URL for Alembic migrations."""
        return self.database_url.replace("+asyncpg", "+psycopg2")


@lru_cache()
def get_settings() -> Settings:
    """Cached settings singleton."""
    return Settings()
