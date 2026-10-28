"""
PhishLens Backend — Scan History & Analytics Router
Serves telemetry logs, past scan results, and distribution statistics.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.db.database import get_db
from backend.db.crud import list_scan_records, get_scan_record, get_scan_statistics
from backend.app.schemas import ScanResponse, StatsResponse

router = APIRouter(prefix="/history", tags=["History & Analytics"])


@router.get("/", response_model=List[ScanResponse], status_code=status.HTTP_200_OK)
async def list_history_endpoint(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    verdict: Optional[str] = Query(None, description="Filter by SAFE, SUSPICIOUS, or PHISHING"),
    db: AsyncSession = Depends(get_db)
):
    """List historical scan records with pagination and verdict filtering."""
    records = await list_scan_records(db=db, skip=skip, limit=limit, verdict=verdict)
    return [
        ScanResponse(
            id=r.id,
            target=r.target,
            scan_type=r.scan_type,
            verdict=r.verdict,
            final_score=r.final_score,
            vision_score=r.vision_score,
            nlp_score=r.nlp_score,
            triggered_signals=r.signals,
            details=r.details,
            created_at=r.created_at
        )
        for r in records
    ]


@router.get("/stats/summary", response_model=StatsResponse, status_code=status.HTTP_200_OK)
async def get_summary_stats_endpoint(db: AsyncSession = Depends(get_db)):
    """Retrieve high-level threat metrics and verdict distribution counts."""
    stats = await get_scan_statistics(db=db)
    return StatsResponse(**stats)


@router.get("/{scan_id}", response_model=ScanResponse, status_code=status.HTTP_200_OK)
async def get_scan_by_id_endpoint(scan_id: int, db: AsyncSession = Depends(get_db)):
    """Retrieve full diagnostic record for a specific scan."""
    record = await get_scan_record(db=db, scan_id=scan_id)
    if not record:
        raise HTTPException(status_code=404, detail=f"Scan record with ID {scan_id} not found")

    return ScanResponse(
        id=record.id,
        target=record.target,
        scan_type=record.scan_type,
        verdict=record.verdict,
        final_score=record.final_score,
        vision_score=record.vision_score,
        nlp_score=record.nlp_score,
        triggered_signals=record.signals,
        details=record.details,
        created_at=record.created_at
    )
