# PhishLens — Backend & Fusion Engine (Role 3)

> **Owner**: Krishna ([@krishna-notfound](https://github.com/krishna-notfound))  
> **Framework**: FastAPI (Async Python 3.11+) + SQLAlchemy (Async SQLite)  
> **Interface Contract**: Implements `backend/fusion/scorer.py` (`fuse_scores`)  
> **Status**: Completed & Tested  

---

## 🏗️ Architecture

```
backend/
├── app/
│   ├── config.py             # Pydantic BaseSettings & threshold configuration
│   ├── main.py               # FastAPI application lifecycle & CORS middleware
│   ├── schemas.py            # Pydantic v2 validation models
│   └── routers/
│       ├── scan.py           # /api/v1/scan/url, /email, /combined
│       ├── history.py        # /api/v1/history/, /stats/summary, /{id}
│       └── feedback.py       # /api/v1/feedback/ analyst reporting
├── db/
│   ├── database.py           # Async SQLAlchemy engine & session factory
│   ├── models.py             # ScanRecord, UserFeedback ORM models
│   └── crud.py               # Async queries, pagination, telemetry stats
├── fusion/
│   ├── rules.py              # Explainable AI rule engine for Vision + NLP
│   └── scorer.py             # fuse_scores() with cross-modal brand boost
├── services/
│   ├── cache.py              # Thread-safe in-memory TTL caching
│   └── orchestrator.py       # Threadpool manager for Vision/NLP inferences
└── tests/                    # Pytest test suite (13 passing tests)
    ├── test_api.py           # FastAPI TestClient endpoint integration tests
    ├── test_cache.py         # Cache eviction and TTL tests
    └── test_scorer.py        # Fusion scoring & edge cases tests
```

---

## ⚡ Multimodal Fusion Scoring

The final verdict is determined by `backend/fusion/scorer.py`:
- **Thresholds**:
  - `final_score >= 0.70` $\rightarrow$ `PHISHING`
  - `0.40 <= final_score < 0.70` $\rightarrow$ `SUSPICIOUS`
  - `final_score < 0.40` $\rightarrow$ `SAFE`
- **Cross-Modal Correlation Boost**: If both Vision (logo detection) and NLP (body text) independently identify the **same brand** being impersonated, a $+0.15$ cross-modal correlation bonus is applied and surfaced as a high-severity alert.

---

## 🚀 Running Locally

```bash
# Start FastAPI backend server
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```

Interactive Swagger UI documentation is available at `http://localhost:8000/docs`.

### Running Tests
```bash
py -m pytest backend/tests/ -v
```
