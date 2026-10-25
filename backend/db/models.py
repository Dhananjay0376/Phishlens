"""
PhishLens Backend — Database Models
Defines ORM entities for scan history, threat telemetry, and feedback.
"""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from .database import Base


class ScanRecord(Base):
    __tablename__ = "scan_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    scan_type = Column(String(32), nullable=False, index=True)  # "url", "email", "combined"
    target = Column(Text, nullable=False)                       # URL or email subject/snippet
    final_score = Column(Float, nullable=False, index=True)
    verdict = Column(String(32), nullable=False, index=True)    # "SAFE", "SUSPICIOUS", "PHISHING"
    
    vision_score = Column(Float, nullable=True)
    nlp_score = Column(Float, nullable=True)
    
    signals = Column(JSON, nullable=False, default=list)        # List[str] explainability signals
    details = Column(JSON, nullable=False, default=dict)        # Full diagnostic dictionary
    
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True
    )

    feedbacks = relationship("UserFeedback", back_populates="scan", cascade="all, delete-orphan")


class UserFeedback(Base):
    __tablename__ = "user_feedbacks"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    scan_id = Column(Integer, ForeignKey("scan_records.id", ondelete="CASCADE"), nullable=False, index=True)
    is_correct = Column(Boolean, nullable=False)
    comment = Column(Text, nullable=True)
    
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    scan = relationship("ScanRecord", back_populates="feedbacks")
