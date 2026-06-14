"""Pydantic schemas for chat request/response."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field

from app.schemas.analysis_input import APKAnalysisInput


class ChatRequest(BaseModel):
    """Request to the AI investigation assistant."""
    question: str = Field(..., min_length=1, max_length=2000, description="User question")
    session_id: Optional[uuid.UUID] = Field(
        None,
        description="Existing session ID to continue conversation",
    )
    analysis_context: Optional[APKAnalysisInput] = Field(
        None,
        description="APK analysis data (required for new sessions)",
    )


class ChatMessageSchema(BaseModel):
    """A single chat message."""
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatResponse(BaseModel):
    """Response from the AI investigation assistant."""
    session_id: uuid.UUID
    answer: str
    evidence_citations: List[str] = Field(
        default_factory=list,
        description="Specific findings cited in the answer",
    )


class ChatSessionResponse(BaseModel):
    """Full chat session with message history."""
    session_id: uuid.UUID
    messages: List[ChatMessageSchema] = Field(default_factory=list)
    created_at: datetime
