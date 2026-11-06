"""
PhishLens — Seed Demo Telemetry Data
Populates SQLite database with realistic historical scans and analyst feedback
for interview demonstrations and dashboard charts.
"""

import asyncio
from datetime import datetime, timedelta, timezone
from backend.db.database import engine, Base, async_session_factory
from backend.db.models import ScanRecord, UserFeedback

SAMPLE_RECORDS = [
    {
        "scan_type": "url",
        "target": "http://paypa1-update.tk/login/auth.php",
        "final_score": 0.88,
        "verdict": "PHISHING",
        "vision_score": 0.85,
        "nlp_score": 0.91,
        "signals": [
            "Critical Cross-Modal Match: Vision & NLP independently identified PayPal impersonation!",
            "Visual Brand Impersonation: Page mimics PayPal with a credential login form",
            "Suspicious TLD: Domain uses abused .tk registrar",
            "Typo-squatting detected: 'paypa1' vs legitimate 'paypal'"
        ],
        "days_ago": 5
    },
    {
        "scan_type": "email",
        "target": "Subject: URGENT: Verify your Microsoft 365 credentials",
        "final_score": 0.78,
        "verdict": "PHISHING",
        "vision_score": None,
        "nlp_score": 0.78,
        "signals": [
            "NLP Impersonation: Email body claims affiliation with Microsoft",
            "Sender Domain Mismatch: Sender address does not belong to claimed brand",
            "Psychological Urgency / Coercion Tactics detected (within 24 hours, suspended)"
        ],
        "days_ago": 4
    },
    {
        "scan_type": "url",
        "target": "https://github.com/Dhananjay0376/Phishlens",
        "final_score": 0.05,
        "verdict": "SAFE",
        "vision_score": 0.05,
        "nlp_score": 0.05,
        "signals": [],
        "days_ago": 3
    },
    {
        "scan_type": "combined",
        "target": "http://netflix-billing-update.xyz/renew",
        "final_score": 0.58,
        "verdict": "SUSPICIOUS",
        "vision_score": 0.52,
        "nlp_score": 0.64,
        "signals": [
            "NLP Impersonation: Email claims Netflix subscription billing issue",
            "High-Risk URL Structure: Suspicious TLD .xyz"
        ],
        "days_ago": 2
    },
    {
        "scan_type": "url",
        "target": "https://amazon.com/orders",
        "final_score": 0.08,
        "verdict": "SAFE",
        "vision_score": 0.08,
        "nlp_score": 0.08,
        "signals": [],
        "days_ago": 1
    }
]


async def seed():
    print("Initializing database tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    print("Seeding demo scan telemetry records...")
    async with async_session_factory() as session:
        for item in SAMPLE_RECORDS:
            created = datetime.now(timezone.utc) - timedelta(days=item["days_ago"])
            rec = ScanRecord(
                scan_type=item["scan_type"],
                target=item["target"],
                final_score=item["final_score"],
                verdict=item["verdict"],
                vision_score=item["vision_score"],
                nlp_score=item["nlp_score"],
                signals=item["signals"],
                details={},
                created_at=created
            )
            session.add(rec)
            await session.commit()
            await session.refresh(rec)

            # Add feedback for first item
            if item["verdict"] == "PHISHING":
                fb = UserFeedback(
                    scan_id=rec.id,
                    is_correct=True,
                    comment="Confirmed live phishing phishing site targeting European banking customers.",
                    created_at=created + timedelta(hours=1)
                )
                session.add(fb)
                await session.commit()

    print("Seeding completed successfully!")


if __name__ == "__main__":
    asyncio.run(seed())
