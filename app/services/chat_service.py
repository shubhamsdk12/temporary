"""Chat service — AI investigation assistant with conversation history."""

from __future__ import annotations

import logging
import uuid
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.prompt_manager import PromptManager
from app.ai.provider import AIMessage, AIProvider, AIResponse
from app.config import Settings
from app.models.audit import ModelResponse
from app.models.chat import ChatMessage, ChatSession, MessageRole
from app.schemas.analysis_input import APKAnalysisInput
from app.schemas.chat import ChatRequest, ChatResponse

logger = logging.getLogger(__name__)

# Maximum number of prior messages to include for context
MAX_HISTORY_MESSAGES = 20


class ChatService:
    """
    Conversational AI investigation assistant.

    Maintains chat sessions tied to APK analysis context.
    All responses are grounded in the provided evidence.
    """

    def __init__(
        self,
        ai_provider: AIProvider,
        prompt_manager: PromptManager,
        settings: Settings,
    ) -> None:
        self._ai = ai_provider
        self._prompts = prompt_manager
        self._settings = settings

    async def chat(
        self,
        request: ChatRequest,
        db: AsyncSession,
    ) -> ChatResponse:
        """
        Process a chat question and return a contextual answer.

        Creates a new session if session_id is not provided.
        """
        # Resolve or create session
        if request.session_id:
            session = await self._get_session(request.session_id, db)
            if not session:
                raise ValueError(f"Chat session {request.session_id} not found")
        else:
            if not request.analysis_context:
                raise ValueError(
                    "analysis_context is required when starting a new chat session"
                )
            session = await self._create_session(request.analysis_context, db)

        # Store user message
        user_msg = ChatMessage(
            session_id=session.id,
            role=MessageRole.USER,
            content=request.question,
        )
        db.add(user_msg)
        await db.flush()

        # Build conversation for AI
        evidence = self._format_evidence(session.analysis_context)
        system_prompt = self._prompts.get_system_prompt()
        user_prompt = self._prompts.render(
            "chat_analyst",
            evidence=evidence,
            question=request.question,
        )

        # Include conversation history
        history = await self._get_history(session.id, db)
        messages: List[AIMessage] = []

        # Add prior conversation turns (up to MAX_HISTORY_MESSAGES)
        for msg in history[-MAX_HISTORY_MESSAGES:]:
            # Skip the message we just added — we'll send it as the final user turn
            if msg.id == user_msg.id:
                continue
            messages.append(AIMessage(role=msg.role.value, content=msg.content))

        # Add current question as the final message
        messages.append(AIMessage(role="user", content=user_prompt))

        # Generate AI response
        response: AIResponse = await self._ai.generate_with_history(
            system_prompt=system_prompt,
            messages=messages,
            temperature=self._settings.ai_temperature_chat,
            max_tokens=self._settings.ai_max_tokens,
        )

        # Store assistant message
        assistant_msg = ChatMessage(
            session_id=session.id,
            role=MessageRole.ASSISTANT,
            content=response.content,
        )
        db.add(assistant_msg)

        # Audit trail
        audit = ModelResponse(
            chat_message_id=assistant_msg.id,
            prompt_template="chat_analyst",
            prompt_version=self._prompts.get_version("chat_analyst"),
            model_name=response.model,
            input_tokens=response.input_tokens,
            output_tokens=response.output_tokens,
            latency_ms=response.latency_ms,
            raw_prompt=user_prompt[:5000],
            raw_response=response.content[:10000],
        )
        db.add(audit)
        await db.flush()

        logger.info(
            "Chat response generated for session %s: %d tokens, %dms",
            session.id,
            response.output_tokens,
            response.latency_ms,
        )

        return ChatResponse(
            session_id=session.id,
            answer=response.content,
            evidence_citations=self._extract_citations(response.content),
        )

    # ------------------------------------------------------------------
    # Session management
    # ------------------------------------------------------------------

    async def _create_session(
        self,
        analysis: APKAnalysisInput,
        db: AsyncSession,
    ) -> ChatSession:
        """Create a new chat session with analysis context."""
        session = ChatSession(
            analysis_context=analysis.model_dump(),
        )
        db.add(session)
        await db.flush()
        logger.info("Created chat session %s", session.id)
        return session

    async def _get_session(
        self,
        session_id: uuid.UUID,
        db: AsyncSession,
    ) -> Optional[ChatSession]:
        """Retrieve an existing chat session."""
        result = await db.execute(
            select(ChatSession).where(ChatSession.id == session_id)
        )
        return result.scalar_one_or_none()

    async def _get_history(
        self,
        session_id: uuid.UUID,
        db: AsyncSession,
    ) -> List[ChatMessage]:
        """Get ordered message history for a session."""
        result = await db.execute(
            select(ChatMessage)
            .where(ChatMessage.session_id == session_id)
            .order_by(ChatMessage.created_at)
        )
        return list(result.scalars().all())

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _format_evidence(context: dict) -> str:
        """Format stored analysis context into evidence text."""
        analysis = APKAnalysisInput.model_validate(context)
        return analysis.to_compact_evidence_summary()

    @staticmethod
    def _extract_citations(response_text: str) -> List[str]:
        """
        Extract evidence citations from the AI response.

        Looks for indicators, permissions, domains, and specific findings
        mentioned in the response.
        """
        citations = []
        # Common indicators to look for
        indicators = [
            "READ_SMS", "SEND_SMS", "READ_CONTACTS", "BIND_ACCESSIBILITY_SERVICE",
            "INTERNET", "RECEIVE_BOOT_COMPLETED", "READ_PHONE_STATE",
            "otp_theft", "credential_harvesting", "accessibility_abuse",
            "overlay_detected", "sms_access", "clipboard_access",
            "network_activity", "self_signed", "data_exfiltration",
        ]
        for indicator in indicators:
            if indicator.lower() in response_text.lower():
                citations.append(indicator)
        return citations
