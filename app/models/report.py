"""Report ORM model."""

from __future__ import annotations

import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, Enum, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSON as PG_JSON, UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.orm.instrumentation import manager_of_class

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class ReportStatus(str, enum.Enum):
    """Report generation lifecycle status."""
    PENDING = "pending"
    GENERATING = "generating"
    COMPLETED = "completed"
    FAILED = "failed"


class Report(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Stores a generated threat intelligence report."""

    __tablename__ = "reports"

    def __new__(cls, *args, **kwargs):
        instance = object.__new__(cls)
        manager_of_class(cls).setup_instance(instance)
        return instance

    # --- APK Identification ---
    apk_name: Mapped[str] = mapped_column(String(512), nullable=False)
    package_name: Mapped[str] = mapped_column(String(512), nullable=False)
    sha256: Mapped[str] = mapped_column(String(64), nullable=False, index=True)

    # --- Risk Assessment ---
    risk_score: Mapped[int] = mapped_column(Integer, nullable=False)
    severity: Mapped[str] = mapped_column(String(20), nullable=False)

    # --- Raw Input ---
    input_data: Mapped[dict] = mapped_column(PG_JSON, nullable=False)

    # --- Generated Sections ---
    executive_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    technical_assessment: Mapped[str | None] = mapped_column(Text, nullable=True)
    risk_explanation: Mapped[str | None] = mapped_column(Text, nullable=True)
    fraud_impact: Mapped[str | None] = mapped_column(Text, nullable=True)
    attack_chain_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    attack_chain_json: Mapped[dict | None] = mapped_column(PG_JSON, nullable=True)
    malware_behavior: Mapped[str | None] = mapped_column(Text, nullable=True)
    recommendations: Mapped[str | None] = mapped_column(Text, nullable=True)
    full_report_markdown: Mapped[str | None] = mapped_column(Text, nullable=True)

    # --- Status ---
    status: Mapped[ReportStatus] = mapped_column(
        Enum(ReportStatus, name="report_status"),
        default=ReportStatus.PENDING,
        nullable=False,
    )
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)

    # --- Relationships ---
    chat_sessions = relationship("ChatSession", back_populates="report", lazy="selectin")
    model_responses = relationship("ModelResponse", back_populates="report", lazy="selectin")

    def __repr__(self) -> str:
        return f"<Report {self.apk_name} [{self.status.value}]>"
