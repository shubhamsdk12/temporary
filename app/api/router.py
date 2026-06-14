"""Root API router — aggregates all endpoint modules."""

from __future__ import annotations

from fastapi import APIRouter

from app.api.endpoints import analysis, chat, export, reports

api_router = APIRouter()

# Report generation & retrieval
api_router.include_router(reports.router)

# Individual analysis modules
api_router.include_router(analysis.router)

# Chat assistant
api_router.include_router(chat.router)

# Export (PDF, JSON, Markdown)
api_router.include_router(export.router)
