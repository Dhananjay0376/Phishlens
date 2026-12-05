"""
PhishLens Backend — Scan Endpoints Router
Handles URL, Email, and Multimodal combined analysis requests.
"""

import asyncio
import csv
import io
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.db.database import get_db
from backend.db.crud import create_scan_record
from backend.app.schemas import (
    URLScanRequest,
    EmailScanRequest,
    CombinedScanRequest,
    ScanResponse,
    BatchScanRequest,
    BatchScanItemResult,
    BatchScanResponse
)
from backend.services.orchestrator import (
    run_url_analysis,
    run_email_analysis,
    run_combined_analysis,
    run_image_analysis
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


async def _run_batch_urls(urls: List[str], concurrency: int, db: AsyncSession) -> BatchScanResponse:
    clean_urls = [u.strip() for u in urls if u and u.strip()]
    if not clean_urls:
        raise HTTPException(status_code=400, detail="No valid URLs provided")

    sem = asyncio.Semaphore(concurrency)

    async def _scan_one(target_url: str):
        async with sem:
            try:
                res = await run_url_analysis(target_url)
                return target_url, res, None
            except Exception as exc:
                return target_url, None, str(exc)

    raw_results = await asyncio.gather(*[_scan_one(u) for u in clean_urls])

    items: List[BatchScanItemResult] = []
    phishing_count = suspicious_count = safe_count = 0

    for target_url, res, err in raw_results:
        if err or res is None:
            items.append(
                BatchScanItemResult(
                    target=target_url,
                    verdict="ERROR",
                    final_score=0.0,
                    error=err or "Unknown error",
                )
            )
            continue

        record = await create_scan_record(
            db=db,
            scan_type=res["scan_type"],
            target=res["target"],
            final_score=res["final_score"],
            verdict=res["verdict"],
            vision_score=res["vision_score"],
            nlp_score=res["nlp_score"],
            signals=res["triggered_signals"],
            details=res["details"],
        )
        v = res["verdict"]
        if v == "PHISHING":
            phishing_count += 1
        elif v == "SUSPICIOUS":
            suspicious_count += 1
        else:
            safe_count += 1

        items.append(
            BatchScanItemResult(
                target=res["target"],
                verdict=v,
                final_score=res["final_score"],
                vision_score=res.get("vision_score"),
                nlp_score=res.get("nlp_score"),
                triggered_signals=res.get("triggered_signals", []),
                scan_id=record.id,
            )
        )

    items.sort(key=lambda x: x.final_score, reverse=True)
    return BatchScanResponse(
        total=len(clean_urls),
        completed=sum(1 for i in items if not i.error),
        phishing_count=phishing_count,
        suspicious_count=suspicious_count,
        safe_count=safe_count,
        results=items,
    )


@router.post("/batch", response_model=BatchScanResponse, status_code=status.HTTP_200_OK)
async def scan_batch_endpoint(payload: BatchScanRequest, db: AsyncSession = Depends(get_db)):
    """High-volume concurrent URL triage for security teams."""
    return await _run_batch_urls(payload.urls, payload.concurrency, db)


@router.post("/batch-csv", response_model=BatchScanResponse, status_code=status.HTTP_200_OK)
async def scan_batch_csv_endpoint(
    file: UploadFile = File(...),
    concurrency: int = Query(5, ge=1, le=20),
    db: AsyncSession = Depends(get_db),
):
    """Upload a CSV (with a 'url' column or first column) or newline-delimited TXT of URLs to triage."""
    raw_bytes = await file.read()
    text = raw_bytes.decode("utf-8", errors="replace").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    urls: List[str] = []
    if (file.filename or "").lower().endswith(".csv"):
        reader = csv.DictReader(io.StringIO(text))
        if reader.fieldnames and any(f.strip().lower() == "url" for f in reader.fieldnames):
            url_col = next(f for f in reader.fieldnames if f.strip().lower() == "url")
            urls = [row[url_col].strip() for row in reader if row.get(url_col, "").strip()]
        else:
            for row in csv.reader(io.StringIO(text)):
                if row and row[0].strip() and not row[0].strip().lower() == "url":
                    urls.append(row[0].strip())
    else:
        urls = [line.strip() for line in text.splitlines() if line.strip()]

    return await _run_batch_urls(urls[:500], concurrency, db)


@router.post("/image", response_model=ScanResponse, status_code=status.HTTP_200_OK)
async def scan_image_endpoint(
    file: UploadFile = File(...),
    url: Optional[str] = Form(None),
    db: AsyncSession = Depends(get_db),
):
    """
    Analyze an uploaded screenshot or logo image (with optional URL context)
    for brand impersonation, login form elements, and visual similarity.
    """
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty")

    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image")

    result = await run_image_analysis(
        image_bytes=raw_bytes,
        filename=file.filename or "upload.png",
        url=url,
    )

    record = await create_scan_record(
        db=db,
        scan_type=result["scan_type"],
        target=result["target"],
        final_score=result["final_score"],
        verdict=result["verdict"],
        vision_score=result["vision_score"],
        nlp_score=result["nlp_score"],
        signals=result["triggered_signals"],
        details=result["details"],
    )
    result["id"] = record.id
    result["created_at"] = record.created_at
    return result
