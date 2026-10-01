# PhishLens 🛡️

> **Multimodal AI-powered phishing detection** — combining Computer Vision and NLP to detect sophisticated visual cloning attacks on corporate login portals.

[![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104+-green.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB.svg)](https://react.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E.svg)](https://supabase.com)

---

## 🧠 Problem

Modern phishing attacks no longer rely on simple spam text. Attackers visually clone corporate login portals (Microsoft 365, PayPal, bank login pages) and use social engineering emails to bypass traditional text-based filters.

PhishLens detects these attacks using a **two-layer multimodal AI approach**:
1. **Visual Layer** — Screenshot analysis detecting cloned brand logos and fake login forms
2. **NLP Layer** — Email/message analysis detecting urgency patterns, impersonation, and suspicious URLs

---

## 🏗️ Architecture

```
                    ┌─────────────────────────────┐
                    │       PhishLens System       │
                    └─────────────┬───────────────┘
                                  │
              ┌───────────────────┼───────────────────┐
              │                   │                   │
    ┌─────────▼──────┐  ┌────────▼────────┐  ┌──────▼──────────┐
    │  Vision Module │  │   NLP Module    │  │ Backend/Dashboard│
    │  (Role 1)      │  │   (Role 2)      │  │  (Role 3)        │
    │                │  │                │  │                   │
    │ • Screenshot   │  │ • Email Parser │  │ • FastAPI REST    │
    │ • Logo Detect  │  │ • URL Features │  │ • Fusion Scorer   │
    │ • Form Detect  │  │ • DistilBERT   │  │ • React Dashboard │
    │ • Similarity   │  │ • Urgency NLP  │  │ • Supabase DB     │
    └────────────────┘  └────────────────┘  └───────────────────┘
              │                   │                   │
              └───────────────────▼───────────────────┘
                           Final Phishing Score
                        (SAFE / SUSPICIOUS / PHISHING)
```

---

## 👥 Team

| Name | Role | Module |
|---|---|---|
| Dhananjay | Visual Analysis & CV | `vision/` |
| Srishti | NLP & Email Analysis | `nlp/` |
| Krishna | Backend, Fusion & Dashboard | `backend/` |

---

## 📁 Project Structure

```
PhishLens/
├── vision/          # CV pipeline — screenshot, logo, form, similarity
├── nlp/             # NLP pipeline — email parser, URL features, classifier
├── backend/         # FastAPI + React dashboard + Supabase
├── data/            # Sample datasets
├── docs/            # Architecture docs and API contracts
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Supabase account

### Vision Module
```bash
cd vision
pip install -r requirements.txt
playwright install chromium
python analyze.py --url "https://example.com"
```

### NLP Module
```bash
cd nlp
pip install -r requirements.txt
python analyze.py --text "Your account has been suspended" --url "http://paypa1.com/login"
```

### Backend + Dashboard
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # fill in Supabase credentials
uvicorn api.main:app --reload

# In another terminal
cd backend/dashboard
npm install
npm run dev
```

---

## 📊 Output Example

```json
{
  "url": "http://micr0s0ft-login.xyz",
  "visual_phishing_score": 0.93,
  "nlp_phishing_score": 0.87,
  "final_score": 0.90,
  "verdict": "PHISHING",
  "logo_detected": "Microsoft",
  "has_login_form": true,
  "urgency_detected": true,
  "impersonation_detected": "Microsoft"
}
```

---

## 📄 License

MIT License — see [LICENSE](LICENSE)
