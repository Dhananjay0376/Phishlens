"""
PhishLens Backend — Pydantic Schemas
Defines request and response payloads for API endpoints.
"""

from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field, HttpUrl


# Scan Request Schemas
class URLScanRequest(BaseModel):
    url: str = Field(..., description="Full URL to analyze", json_schema_extra={"example": "http://paypa1-verify.tk/login"})


class EmailScanRequest(BaseModel):
    text: str = Field(..., description="Raw email text, RFC 2822 or message content")
    url: Optional[str] = Field(None, description="Target URL if known", json_schema_extra={"example": "http://paypa1-verify.tk/login"})


class CombinedScanRequest(BaseModel):
    email_text: str = Field(..., description="Email text or message body")
    url: Optional[str] = Field(None, description="Target URL (will extract from email if empty)")


# Scan Response Schemas
class ScanResponse(BaseModel):
    id: Optional[int] = None
    target: str
    scan_type: str
    verdict: str = Field(..., description="'SAFE' | 'SUSPICIOUS' | 'PHISHING'")
    final_score: float = Field(..., ge=0.0, le=1.0)
    vision_score: Optional[float] = None
    nlp_score: Optional[float] = None
    triggered_signals: List[str] = Field(default_factory=list)
    details: Dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None


# Analytics Schemas
class StatsResponse(BaseModel):
    total_scans: int
    phishing_count: int
    suspicious_count: int
    safe_count: int
    average_threat_score: float


# Feedback Schemas
class FeedbackCreate(BaseModel):
    scan_id: int
    is_correct: bool
    comment: Optional[str] = None


class FeedbackResponse(BaseModel):
    id: int
    scan_id: int
    is_correct: bool
    comment: Optional[str] = None
    created_at: datetime
