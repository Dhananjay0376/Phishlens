"""
PhishLens Backend — Scan Endpoints Router
Handles URL, Email, and Multimodal combined analysis requests.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.db.database import get_db
from backend.db.crud import create_scan_record
from backend.app.schemas import (
    URLScanRequest,
    EmailScanRequest,
    CombinedScanRequest,
    ScanResponse
)
from backend.services.orchestrator import (
    run_url_analysis,
    run_email_analysis,
    run_combined_analysis
)

router = APIRouter(prefix="/scan", tags=["Scanning"])


@router.post("/url", response_model=ScanResponse, status_code=status.HTTP_200_OK)
async def scan_url_endpoint(payload: URLScanRequest, db: AsyncSession = Depends(get_db)):
    """
    Scan a target URL with computer vision, logo detection, and lexical heuristics.
    """
    if not payload.url.strip():
        raise HTTPException(status_code=400, detail="URL cannot be empty")

    result = await run_url_analysis(payload.url)

    # Persist scan telemetry in database
    record = await create_scan_record(
        db=db,
        scan_type=result["scan_type"],
        target=result["target"],
        final_score=result["final_score"],
        verdict=result["verdict"],
        vision_score=result["vision_score"],
        nlp_score=result["nlp_score"],
        signals=result["triggered_signals"],
        details=result["details"]
    )
    result["id"] = record.id
    result["created_at"] = record.created_at
    return result


@router.post("/email", response_model=ScanResponse, status_code=status.HTTP_200_OK)
async def scan_email_endpoint(payload: EmailScanRequest, db: AsyncSession = Depends(get_db)):
    """
    Analyze email content or message text for social engineering, urgency, and brand impersonation.
    """
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Email body or message text cannot be empty")

    result = await run_email_analysis(payload.text, url=payload.url)

    record = await create_scan_record(
        db=db,
        scan_type=result["scan_type"],
        target=result["target"],
        final_score=result["final_score"],
        verdict=result["verdict"],
        vision_score=result["vision_score"],
        nlp_score=result["nlp_score"],
        signals=result["triggered_signals"],
        details=result["details"]
    )
    result["id"] = record.id
    result["created_at"] = record.created_at
    return result


@router.post("/combined", response_model=ScanResponse, status_code=status.HTTP_200_OK)
async def scan_combined_endpoint(payload: CombinedScanRequest, db: AsyncSession = Depends(get_db)):
    """
    Execute full multi-modal analysis across both email body and target URL in parallel.
    """
    if not payload.email_text.strip():
        raise HTTPException(status_code=400, detail="Email text cannot be empty")

    result = await run_combined_analysis(payload.email_text, url=payload.url)

    record = await create_scan_record(
        db=db,
        scan_type=result["scan_type"],
        target=result["target"],
        final_score=result["final_score"],
        verdict=result["verdict"],
        vision_score=result["vision_score"],
        nlp_score=result["nlp_score"],
        signals=result["triggered_signals"],
        details=result["details"]
    )
    result["id"] = record.id
    result["created_at"] = record.created_at
    return result
