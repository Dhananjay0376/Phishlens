# PhishLens 🛡️

> **Multimodal AI-Powered Phishing Threat Intelligence Platform**  
> Combining Computer Vision, Natural Language Processing, and Heuristic Fusion to identify visual credential harvesting and sophisticated brand impersonation attacks.

[![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.2+-61DAFB.svg)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.0+-646CFF.svg)](https://vitejs.dev)
[![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED.svg)](https://www.docker.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🧠 The Problem

Traditional email security gateways and spam filters analyze text headers and URL blocklists. Modern phishing campaigns evade these checks by:
1. **Visually cloning corporate portals** (e.g. Microsoft 365, PayPal, Google Workspace, AWS) down to the pixel.
2. **Deploying zero-day lookalike domains** and subdomains on uncataloged TLDs (`.tk`, `.ml`, `.xyz`).
3. **Employing psychological urgency tactics** ("account locked in 24 hours", "tax refund pending") to coerce victim action.

PhishLens combats this using a **Multimodal Threat Intelligence Engine**:
- **Computer Vision Layer**: Automated headless browser rendering, YOLO/contour logo detection, login form field classification, and Structural Similarity (SSIM/pHash) comparison against verified brand landing pages.
- **Natural Language Processing Layer**: RFC 2822 header inspection, MIME multipart extraction, Levenshtein edit-distance typosquatting checks, urgency keyword density scoring, and DistilBERT classification.
- **Multimodal Fusion Engine**: Weighted score synthesis with explainable AI signal auditing and cross-modal correlation bonuses.

---

## 🏗️ System Architecture

```
                                  ┌─────────────────────────────┐
                                  │       PhishLens Core        │
                                  └─────────────┬───────────────┘
                                                │
                 ┌──────────────────────────────┼──────────────────────────────┐
                 │                              │                              │
       ┌─────────▼──────────┐         ┌─────────▼──────────┐        ┌──────────▼─────────┐
       │   Vision Module    │         │     NLP Module     │        │  Backend & Fusion  │
       │     (Role 1)       │         │      (Role 2)      │        │      (Role 3)      │
       │                    │         │                    │        │                    │
       │ • Playwright DOM   │         │ • RFC 2822 Parser  │        │ • FastAPI Engine   │
       │ • Logo Detection   │         │ • URL Lexical Feats│        │ • Cross-Modal Boost│
       │ • Form Classifier  │         │ • DistilBERT Model │        │ • Async SQLite DB  │
       │ • SSIM/pHash Comp  │         │ • Urgency Scorer   │        │ • TTL LRU Cache    │
       └─────────┬──────────┘         └─────────┬──────────┘        └──────────┬─────────┘
                 │                              │                              │
                 └──────────────────────────────┼──────────────────────────────┘
                                                │
                                    ┌───────────▼───────────┐
                                    │    Fusion Scorer      │
                                    │  (SAFE / SUSPICIOUS / │
                                    │       PHISHING)       │
                                    └───────────┬───────────┘
                                                │
                         ┌──────────────────────┴──────────────────────┐
                         │                                             │
               ┌─────────▼──────────┐                        ┌─────────▼──────────┐
               │   React Dashboard  │                        │  Chrome Extension  │
               │ • Risk SVG Gauge   │                        │ • Active Tab Scan  │
               │ • Signal Checklist │                        │ • Real-time Badge  │
               │ • Audit Telemetry  │                        │ • Link Highlighting│
               └────────────────────┘                        └────────────────────┘
```

---

## 👥 Engineering Team & Module Ownership

| Contributor | GitHub Profile | Module & Responsibilities |
|---|---|---|
| **Dhananjay** (Lead) | [@Dhananjay0376](https://github.com/Dhananjay0376) | **Vision Engine**: Playwright screenshotter, brand logo detector, login form heuristic classifier, visual perceptual hash (pHash/SSIM) similarity pipeline (`vision/`). |
| **Srishti Upadhyay** | [@Srishti-ui731](https://github.com/Srishti-ui731) | **NLP Threat Intelligence**: RFC 2822 MIME parser, brand typosquatting edit-distance extractor, urgency keyword engine, DistilBERT classification pipeline (`nlp/`). |
| **Krishna** | [@krishna-notfound](https://github.com/krishna-notfound) | **Backend, Fusion & UI**: FastAPI async REST server, multimodal correlation fusion scorer, SQLite/SQLAlchemy telemetry, React 18 dashboard, Manifest V3 Chrome extension (`backend/`, `frontend/`, `extension/`). |

---

## 📁 Repository Structure

```
PhishLens/
├── backend/                  # Role 3: FastAPI REST API & Fusion Scorer
│   ├── app/                  # Application routers, config, and schemas
│   ├── db/                   # Async SQLAlchemy models and CRUD helpers
│   ├── fusion/               # Multimodal fusion scoring & explainability rules
│   ├── services/             # In-memory TTL cache & threadpool orchestrator
│   └── tests/                # 17 passing integration & unit tests
├── frontend/                 # Role 3: React 18 + Vite + Tailwind Dashboard
│   ├── src/components/       # Gauge, KPI cards, scan form, telemetry table
│   └── src/api/              # REST client library
├── extension/                # Role 3: Manifest V3 Chrome Browser Extension
│   ├── manifest.json         # Extension manifest
│   ├── background.js         # Service worker
│   └── popup.html / js       # Extension popup interface
├── nlp/                      # Role 2: NLP Threat Intelligence & URLs
│   ├── classifier/           # Urgency lexicons, DistilBERT, synthetic dataset
│   ├── email_parser/         # MIME multipart and link extractor
│   ├── url_features/         # Brand edit-distance, TLD, WHOIS age
│   └── tests/                # 15 passing NLP unit & integration tests
├── vision/                   # Role 1: Computer Vision & Visual Cloning
│   ├── form_detector/        # Form & input field classifiers
│   ├── logo_detector/        # Brand logo pattern matching
│   ├── screenshotter/        # Playwright headless browser capture
│   ├── similarity/           # Structural similarity & perceptual hashing
│   └── tests/                # 14 passing Vision unit tests
├── docs/                     # Interface contracts & teammate onboarding guides
│   ├── api_contract.md       # Stable inter-module contract
│   └── TEAMMATE_GUIDES.md    # Detailed submodule specifications
├── scripts/                  # Utilities (seed demo telemetry, benchmarks)
└── docker-compose.yml        # Full-stack container orchestration
```

---

## ⚡ Quickstart & Local Setup

### 1. Backend Service
```bash
# Install dependencies
pip install -r backend/requirements.txt

# Start FastAPI server
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```
Interactive API docs are live at `http://localhost:8000/docs`.

### 2. Frontend React Dashboard
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` to interact with the threat intelligence dashboard.

### 3. Seed Demo Data (Optional)
```bash
python scripts/seed_demo_data.py
```

### 4. Running the Test Suites
```bash
# Backend test suite (17 tests)
py -m pytest backend/tests/ -v

# NLP test suite (15 tests)
py -m pytest nlp/tests/ -v

# Vision test suite (14 tests)
py -m pytest vision/tests/ -v
```

---

## 🐳 Docker Deployment

Run the complete platform (backend + frontend reverse proxy) with one command:
```bash
docker-compose up --build
```
- Dashboard: `http://localhost:3000`
- API Backend: `http://localhost:8000`
