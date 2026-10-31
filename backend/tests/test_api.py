"""
Integration tests for FastAPI REST API endpoints.
"""

import asyncio
import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.db.database import engine, Base


@pytest.fixture(autouse=True, scope="module")
def setup_test_db():
    """Ensure database tables exist before API tests run."""
    async def init_db():
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    asyncio.run(init_db())
    yield


client = TestClient(app)


def test_health_check_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "service" in data


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert "docs_url" in response.json()


def test_scan_email_api():
    payload = {
        "text": (
            "From: security-alert@paypa1-fake.tk\n"
            "Subject: URGENT: Verify your PayPal account immediately!\n\n"
            "Your PayPal account will be suspended within 24 hours. "
            "Action required: Confirm your identity immediately at http://paypa1-update.tk/login"
        ),
        "url": "http://paypa1-update.tk/login"
    }
    response = client.post("/api/v1/scan/email", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["verdict"] in ["SUSPICIOUS", "PHISHING"]
    assert data["final_score"] >= 0.40
    assert "id" in data


def test_scan_empty_payload_validation():
    response = client.post("/api/v1/scan/email", json={"text": ""})
    assert response.status_code == 400


def test_history_and_stats_api():
    response = client.get("/api/v1/history/stats/summary")
    assert response.status_code == 200
    data = response.json()
    assert "total_scans" in data
    assert "phishing_count" in data


def test_feedback_api():
    # 1. Create a scan
    scan_res = client.post(
        "/api/v1/scan/email",
        json={"text": "Hello, meeting at 3pm."}
    )
    scan_id = scan_res.json()["id"]

    # 2. Submit feedback
    fb_res = client.post(
        "/api/v1/feedback/",
        json={"scan_id": scan_id, "is_correct": True, "comment": "Accurate benign verdict"}
    )
    assert fb_res.status_code == 201
    assert fb_res.json()["is_correct"] is True
