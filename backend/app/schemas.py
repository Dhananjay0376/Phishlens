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


# Gmail Integration Schemas
class GmailTestRequest(BaseModel):
    email: str = Field(..., description="Gmail address")
    app_password: str = Field(..., description="16-character Google App Password")


class GmailScanRequest(BaseModel):
    email: str = Field(..., description="Gmail address")
    app_password: str = Field(..., description="16-character Google App Password")
    max_emails: int = Field(5, ge=1, le=25, description="Number of recent emails to scan")
    unread_only: bool = Field(False, description="Scan only unread messages if True")
    scan_links: bool = Field(True, description="Execute vision/lexical scans on extracted links")


class GmailEmailResult(BaseModel):
    id: str
    subject: str
    sender: str
    date: Optional[str] = None
    verdict: str
    final_score: float
    triggered_signals: List[str] = Field(default_factory=list)
    extracted_urls: List[str] = Field(default_factory=list)
    scan_id: Optional[int] = None
    details: Dict[str, Any] = Field(default_factory=dict)


class GmailScanResponse(BaseModel):
    scanned_count: int
    phishing_count: int
    suspicious_count: int
    safe_count: int
    emails: List[GmailEmailResult]
