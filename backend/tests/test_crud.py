"""
Unit tests for backend.db.crud module.
"""

import pytest
from backend.db.database import async_session_factory, engine, Base
from backend.db.crud import (
    create_scan_record,
    get_scan_record,
    list_scan_records,
    get_scan_statistics,
    create_user_feedback
)


@pytest.fixture(autouse=True)
async def setup_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


@pytest.mark.asyncio
async def test_crud_scan_creation_and_retrieval():
    async with async_session_factory() as db:
        record = await create_scan_record(
            db=db,
            scan_type="url",
            target="http://fake-login.xyz",
            final_score=0.85,
            verdict="PHISHING",
            vision_score=0.80,
            nlp_score=0.90,
            signals=["Fake Brand Logo", "Password Form"],
            details={"test": True}
        )
        assert record.id is not None
        assert record.verdict == "PHISHING"
        assert record.final_score == 0.85

        fetched = await get_scan_record(db, record.id)
        assert fetched is not None
        assert fetched.target == "http://fake-login.xyz"
        assert len(fetched.signals) == 2


@pytest.mark.asyncio
async def test_crud_pagination_and_verdict_filtering():
    async with async_session_factory() as db:
        await create_scan_record(db, "url", "https://safe1.com", 0.1, "SAFE")
        await create_scan_record(db, "url", "https://safe2.com", 0.2, "SAFE")
        await create_scan_record(db, "url", "http://phish1.tk", 0.9, "PHISHING")

        all_scans = await list_scan_records(db, skip=0, limit=10)
        assert len(all_scans) >= 3

        only_phish = await list_scan_records(db, skip=0, limit=10, verdict="PHISHING")
        assert len(only_phish) >= 1
        assert all(s.verdict == "PHISHING" for s in only_phish)

        only_safe = await list_scan_records(db, skip=0, limit=10, verdict="SAFE")
        assert len(only_safe) >= 2
        assert all(s.verdict == "SAFE" for s in only_safe)


@pytest.mark.asyncio
async def test_crud_scan_statistics_aggregation():
    async with async_session_factory() as db:
        stats = await get_scan_statistics(db)
        assert "total_scans" in stats
        assert "phishing_count" in stats
        assert "suspicious_count" in stats
        assert "safe_count" in stats
        assert stats["total_scans"] >= 3


@pytest.mark.asyncio
async def test_crud_feedback_association():
    async with async_session_factory() as db:
        scan = await create_scan_record(db, "url", "http://test-fb.com", 0.75, "PHISHING")
        feedback = await create_user_feedback(
            db=db,
            scan_id=scan.id,
            is_correct=True,
            comment="Analyst verified phishing landing page"
        )
        assert feedback.id is not None
        assert feedback.scan_id == scan.id
        assert feedback.is_correct is True



