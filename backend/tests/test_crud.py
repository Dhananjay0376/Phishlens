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
