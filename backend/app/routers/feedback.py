"""
PhishLens Backend — User Feedback Router
Collects analyst feedback and false positive reports to refine model accuracy.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from backend.db.database import get_db
from backend.db.crud import get_scan_record, create_user_feedback
from backend.app.schemas import FeedbackCreate, FeedbackResponse

router = APIRouter(prefix="/feedback", tags=["Feedback"])


@router.post("/", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
async def submit_feedback_endpoint(payload: FeedbackCreate, db: AsyncSession = Depends(get_db)):
    """Record analyst verification or false positive report for a scan."""
    scan = await get_scan_record(db=db, scan_id=payload.scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail=f"Cannot submit feedback for non-existent scan ID {payload.scan_id}")

    feedback = await create_user_feedback(
        db=db,
        scan_id=payload.scan_id,
        is_correct=payload.is_correct,
        comment=payload.comment
    )

    return FeedbackResponse(
        id=feedback.id,
        scan_id=feedback.scan_id,
        is_correct=feedback.is_correct,
        comment=feedback.comment,
        created_at=feedback.created_at
    )
