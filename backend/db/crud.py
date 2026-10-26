"""
PhishLens Backend — Database CRUD Operations
Provides asynchronous query helpers for scans, telemetry, and analytics.
"""

from typing import List, Optional, Dict, Any
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from .models import ScanRecord, UserFeedback


async def create_scan_record(
    db: AsyncSession,
    scan_type: str,
    target: str,
    final_score: float,
    verdict: str,
    vision_score: Optional[float] = None,
    nlp_score: Optional[float] = None,
    signals: Optional[List[str]] = None,
    details: Optional[Dict[str, Any]] = None
) -> ScanRecord:
    """Insert a new scan result record."""
    record = ScanRecord(
        scan_type=scan_type,
        target=target,
        final_score=round(final_score, 4),
        verdict=verdict,
        vision_score=round(vision_score, 4) if vision_score is not None else None,
        nlp_score=round(nlp_score, 4) if nlp_score is not None else None,
        signals=signals or [],
        details=details or {}
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def get_scan_record(db: AsyncSession, scan_id: int) -> Optional[ScanRecord]:
    """Retrieve a single scan record by ID."""
    result = await db.execute(select(ScanRecord).where(ScanRecord.id == scan_id))
    return result.scalar_one_or_none()


async def list_scan_records(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 50,
    verdict: Optional[str] = None
) -> List[ScanRecord]:
    """List recent scan records with pagination and optional verdict filter."""
    query = select(ScanRecord).order_by(desc(ScanRecord.created_at)).offset(skip).limit(limit)
    if verdict:
        query = query.where(ScanRecord.verdict == verdict.upper())
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_scan_statistics(db: AsyncSession) -> Dict[str, Any]:
    """Aggregate metrics on total scans and threat distribution."""
    total_query = select(func.count(ScanRecord.id))
    total = (await db.execute(total_query)).scalar_one() or 0

    phish_query = select(func.count(ScanRecord.id)).where(ScanRecord.verdict == "PHISHING")
    phishing = (await db.execute(phish_query)).scalar_one() or 0

    susp_query = select(func.count(ScanRecord.id)).where(ScanRecord.verdict == "SUSPICIOUS")
    suspicious = (await db.execute(susp_query)).scalar_one() or 0

    safe_query = select(func.count(ScanRecord.id)).where(ScanRecord.verdict == "SAFE")
    safe = (await db.execute(safe_query)).scalar_one() or 0

    avg_score_query = select(func.avg(ScanRecord.final_score))
    avg_score = (await db.execute(avg_score_query)).scalar_one() or 0.0

    return {
        "total_scans": total,
        "phishing_count": phishing,
        "suspicious_count": suspicious,
        "safe_count": safe,
        "average_threat_score": round(float(avg_score), 4)
    }


async def create_user_feedback(
    db: AsyncSession,
    scan_id: int,
    is_correct: bool,
    comment: Optional[str] = None
) -> UserFeedback:
    """Record user feedback / false positive reporting for a scan."""
    fb = UserFeedback(
        scan_id=scan_id,
        is_correct=is_correct,
        comment=comment
    )
    db.add(fb)
    await db.commit()
    await db.refresh(fb)
    return fb
