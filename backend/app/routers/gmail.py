"""
PhishLens Backend — Real Gmail Scan Router
Provides REST endpoints to verify Gmail IMAP credentials and scan real inbox messages.
"""

import asyncio
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.db.database import get_db
from backend.db.crud import create_scan_record
from backend.services.gmail_service import test_gmail_credentials, fetch_gmail_emails
from backend.services.orchestrator import run_email_analysis, run_combined_analysis
from backend.app.schemas import (
    GmailTestRequest,
    GmailScanRequest,
    GmailScanResponse,
    GmailEmailResult
)

router = APIRouter(prefix="/gmail", tags=["Gmail"])


@router.post("/test-connection", status_code=status.HTTP_200_OK)
async def test_connection_endpoint(payload: GmailTestRequest):
    """
    Test IMAP connection to Gmail with provided email and Google App Password.
    """
    result = await asyncio.to_thread(
        test_gmail_credentials,
        payload.email,
        payload.app_password
    )
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=result.get("error", "Failed to connect to Gmail.")
        )
    return result


@router.post("/scan-inbox", response_model=GmailScanResponse, status_code=status.HTTP_200_OK)
async def scan_gmail_inbox_endpoint(payload: GmailScanRequest, db: AsyncSession = Depends(get_db)):
    """
    Fetch recent messages from Gmail INBOX and run PhishLens multimodal threat detection.
    """
    # 1. Fetch emails from Gmail via worker thread
    try:
        emails = await asyncio.to_thread(
            fetch_gmail_emails,
            payload.email,
            payload.app_password,
            payload.max_emails,
            payload.unread_only
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error connecting or fetching from Gmail: {str(e)}"
        )

    if not emails:
        return GmailScanResponse(
            scanned_count=0,
            phishing_count=0,
            suspicious_count=0,
            safe_count=0,
            emails=[]
        )

    analyzed_results = []
    phishing_count = 0
    suspicious_count = 0
    safe_count = 0

    # 2. Analyze each email (whole body + up to 3 extracted links, keeping highest-risk result)
    for item in emails:
        text_content = f"From: {item['sender']}\nSubject: {item['subject']}\n\n{item['body']}"
        links_to_scan = item["links"][:3] if (item["links"] and payload.scan_links) else []

        if links_to_scan:
            candidates = [await run_combined_analysis(text_content, url=link) for link in links_to_scan]
            scan_out = max(candidates, key=lambda r: r.get("final_score", 0.0))
        else:
            scan_out = await run_email_analysis(text_content)

        # 3. Persist to database history
        record = await create_scan_record(
            db=db,
            scan_type="gmail",
            target=f"[{item['sender']}] {item['subject']}",
            final_score=scan_out["final_score"],
            verdict=scan_out["verdict"],
            vision_score=scan_out.get("vision_score"),
            nlp_score=scan_out.get("nlp_score"),
            signals=scan_out.get("triggered_signals", []),
            details={
                "gmail_id": item["id"],
                "sender": item["sender"],
                "subject": item["subject"],
                "date": item["date"],
                "extracted_urls": item["links"],
                "orchestrator_details": scan_out.get("details", {})
            }
        )

        verdict = scan_out["verdict"]
        if verdict == "PHISHING":
            phishing_count += 1
        elif verdict == "SUSPICIOUS":
            suspicious_count += 1
        else:
            safe_count += 1

        analyzed_results.append(GmailEmailResult(
            id=item["id"],
            subject=item["subject"],
            sender=item["sender"],
            date=item["date"],
            verdict=verdict,
            final_score=scan_out["final_score"],
            triggered_signals=scan_out.get("triggered_signals", []),
            extracted_urls=item["links"],
            scan_id=record.id,
            details=scan_out.get("details", {})
        ))

    return GmailScanResponse(
        scanned_count=len(analyzed_results),
        phishing_count=phishing_count,
        suspicious_count=suspicious_count,
        safe_count=safe_count,
        emails=analyzed_results
    )
