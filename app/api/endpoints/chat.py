"""Chat endpoint — AI investigation assistant."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.prompt_manager import PromptManager
from app.ai.provider import AIProvider
from app.config import Settings
from app.dependencies import get_ai_provider, get_db, get_prompt_manager, get_settings_dep
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import ChatService

router = APIRouter(tags=["Chat"])


def _get_chat_service(
    ai: AIProvider = Depends(get_ai_provider),
    prompts: PromptManager = Depends(get_prompt_manager),
    settings: Settings = Depends(get_settings_dep),
) -> ChatService:
    return ChatService(ai, prompts, settings)


@router.post(
    "/chat",
    response_model=ChatResponse,
    summary="AI Investigation Assistant",
    description=(
        "Ask questions about APK analysis findings. "
        "Provide analysis_context for a new session, or session_id to continue."
    ),
)
async def chat(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
    service: ChatService = Depends(_get_chat_service),
) -> ChatResponse:
    """Send a question to the AI investigation assistant."""
    return await service.chat(request, db)
