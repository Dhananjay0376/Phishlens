# PhishLens — Teammate Guides

> This document is for **Srishti (Role 2 — NLP)** and **Krishna (Role 3 — Backend/Dashboard)**.
> Read your section carefully before starting. Each section tells you exactly what to build,
> what NOT to touch, and how to instruct Antigravity (AI assistant) to do your work.

---

## ⚠️ Golden Rules for All Three of Us

1. **Never commit to `main` directly** — work on your branch only:
   - Dhananjay → `dev/vision`
   - Srishti → `dev/nlp`
   - Krishna → `dev/backend`
2. **Never edit another person's folder.** Dhananjay owns `vision/`, Srishti owns `nlp/`, Krishna owns `backend/`.
3. **The only shared folders are** `data/`, `docs/`, and root `README.md` — coordinate before editing these.
4. **The API contract in `docs/api_contract.md` is frozen** — don't change function signatures without telling the group first.

---

---

# 🟡 GUIDE FOR SRISHTI — Role 2: NLP & Email Analysis

## What You Own
```
PhishLens/
└── nlp/
    ├── email_parser/     ← parse raw emails
    ├── url_features/     ← extract URL-level features
    ├── classifier/       ← phishing classifier model
    ├── models/           ← saved model weights
    ├── tests/            ← your unit tests
    ├── requirements.txt
    └── README.md
```

## What You Need to Deliver (the contract)

Your final deliverable is **one callable Python function** that Krishna will import:

```python
# nlp/analyze.py
def analyze_email(text: str, url: str) -> dict:
    return {
        "urgency_score": float,          # 0.0 to 1.0
        "impersonation_detected": str,   # "Microsoft" / None
        "url_suspicion_score": float,    # 0.0 to 1.0
        "nlp_phishing_score": float      # FINAL combined score 0.0–1.0
    }
```

**Do not change the key names or types.** Krishna's fusion layer depends on these exactly.

---

## Week-by-Week Plan

### Week 1 — Email Parser + URL Features
Build `nlp/email_parser/parser.py`:
- Accept raw email string or `.eml` file
- Extract: `subject`, `body`, `sender_email`, `links[]`

Build `nlp/url_features/extractor.py`:
- Given a URL string, extract:
  - Domain age via `python-whois`
  - Levenshtein distance from known brands (`Microsoft`, `PayPal`, `Google`, etc.)
  - Count of special chars (`-`, `@`, `%`) in domain
  - Subdomain depth
  - Suspicious TLDs (`.xyz`, `.tk`, `.ml`, etc.)

### Week 2 — Phishing Classifier
- Download dataset: [Kaggle Phishing Email Dataset](https://www.kaggle.com/datasets/naserabdullahalam/phishing-email-dataset)
- Fine-tune `distilbert-base-uncased` on phishing vs. ham emails
- Train on **Google Colab** (free GPU) — save model weights to `nlp/models/`
- Build `nlp/classifier/model.py` with a `predict(text) -> float` function

### Week 3 — Urgency + Impersonation Detection
- Build keyword/regex rules for urgency: "verify immediately", "account suspended", "click now"
- Build impersonation detector: check if email body/subject mentions brand names that don't match sender domain
- Combine everything into the final `analyze_email()` function

### Week 4 — Tests + Integration
- Write tests in `nlp/tests/`
- Confirm your function output matches the contract above
- Tell Krishna you're ready for integration

---

## Libraries to Install
```
pip install transformers torch python-whois python-Levenshtein \
            beautifulsoup4 pandas scikit-learn
```

---

## How to Use Antigravity (AI) for Your Work

**Open your workspace** `d:\PhishLens` in your editor and start a conversation with Antigravity. Use these exact prompts:

### Starting Prompt (say this first every session):
> "I am Srishti working on Role 2 (NLP) of PhishLens. My folder is `nlp/`. Do NOT touch `vision/` or `backend/`. I need you to help me build [specific task]."

### Prompt Templates:

**To build the email parser:**
> "Build `nlp/email_parser/parser.py`. It should accept a raw email string and return a dict with keys: subject, body, sender_email, links (list of URLs). Use Python's built-in `email` library."

**To build URL feature extractor:**
> "Build `nlp/url_features/extractor.py`. Given a URL string, extract: domain_age_days (use python-whois), brand_similarity_score (Levenshtein vs list of top brands), special_char_count, subdomain_depth, is_suspicious_tld. Return as a dict."

**To fine-tune DistilBERT on Colab:**
> "Write a Google Colab notebook (`nlp/notebooks/train_classifier.ipynb`) that fine-tunes distilbert-base-uncased on a CSV with columns 'text' and 'label' (0=ham, 1=phishing). Save the model to /content/phish_model and show how to download it."

**To build the final analyze_email function:**
> "Build `nlp/analyze.py` with function `analyze_email(text: str, url: str) -> dict`. It should call the email parser, url extractor, and loaded DistilBERT model, then return urgency_score, impersonation_detected, url_suspicion_score, nlp_phishing_score."

**To write tests:**
> "Write pytest tests in `nlp/tests/test_analyze.py` for the analyze_email function. Use mock URLs and email text strings. Test that all 4 keys are present and values are floats between 0 and 1."

### ⚠️ Things to tell Antigravity to NEVER do:
- "Do not edit anything in `vision/` or `backend/`"
- "Do not change `docs/api_contract.md` without my instruction"
- "Only commit to branch `dev/nlp`"

---

---

# 🟢 GUIDE FOR KRISHNA — Role 3: Backend, Fusion & Dashboard

## What You Own
```
PhishLens/
└── backend/
    ├── api/           ← FastAPI app
    ├── fusion/        ← score combiner
    ├── dashboard/     ← React frontend
    ├── db/            ← Supabase schema & migrations
    ├── tests/         ← your unit tests
    ├── requirements.txt
    └── README.md
```

## What You Need to Deliver

A **FastAPI backend** with a **React dashboard** that:
1. Accepts a URL + email text
2. Calls Dhananjay's `vision/analyze.py` and Srishti's `nlp/analyze.py`
3. Fuses scores into a final verdict
4. Stores results in Supabase
5. Displays results on a React dashboard

---

## Week-by-Week Plan

### Week 1 — Repo Setup + API Skeleton
- Set up `backend/api/main.py` with FastAPI
- Create stub endpoints (they don't need to work yet):
  - `POST /analyze` — accepts `{url: str, email_text: str}`
  - `GET /reports` — returns list of past analyses
- Set up Supabase project, create `reports` table
- Set up React app in `backend/dashboard/`

### Week 2 — Fusion Logic + DB Integration
- Build `backend/fusion/scorer.py`:
  ```python
  def fuse_scores(vision_result: dict, nlp_result: dict) -> dict:
      # Weighted average
      final = 0.5 * vision_result["visual_phishing_score"] \
            + 0.5 * nlp_result["nlp_phishing_score"]
      return {
          "final_score": round(final, 3),
          "verdict": "PHISHING" if final > 0.7 else "SUSPICIOUS" if final > 0.4 else "SAFE",
          "triggered_signals": []  # list what fired
      }
  ```
- Connect `POST /analyze` to Supabase: save every analysis result

### Week 3 — React Dashboard UI
- Build dashboard pages:
  - **Home/Input**: URL input + email text box + "Analyze" button
  - **Results**: Gauge chart for risk score, screenshot preview, signal breakdown table
  - **Reports**: Table of all past analyses with filter/search
- Use Axios to call your FastAPI backend

### Week 4 — Integration + Full Pipeline Demo
- Import actual `analyze_url` from Dhananjay's module
- Import actual `analyze_email` from Srishti's module
- Run full end-to-end test
- Polish UI for SIH demo

---

## Libraries to Install

**Backend:**
```
pip install fastapi uvicorn supabase python-dotenv httpx
```

**Frontend (inside `backend/dashboard/`):**
```
npx create-vite@latest . -- --template react
npm install axios recharts lucide-react
```

---

## Supabase Table Schema

```sql
CREATE TABLE reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL,
  email_text TEXT,
  visual_phishing_score FLOAT,
  nlp_phishing_score FLOAT,
  final_score FLOAT,
  verdict TEXT,
  screenshot_url TEXT,
  logo_detected TEXT,
  has_login_form BOOLEAN,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## How to Use Antigravity (AI) for Your Work

### Starting Prompt (say this first every session):
> "I am Krishna working on Role 3 (Backend + Dashboard) of PhishLens. My folder is `backend/`. Do NOT touch `vision/` or `nlp/`. I need you to help me build [specific task]."

### Prompt Templates:

**To build FastAPI skeleton:**
> "Build `backend/api/main.py` with FastAPI. Add two stub endpoints: POST /analyze (accepts {url: str, email_text: str}, returns a placeholder dict) and GET /reports (returns empty list). Add CORS middleware for localhost:5173."

**To build fusion scorer:**
> "Build `backend/fusion/scorer.py` with function `fuse_scores(vision_result: dict, nlp_result: dict) -> dict`. Compute weighted average (50/50) of vision_result['visual_phishing_score'] and nlp_result['nlp_phishing_score']. Return final_score, verdict (PHISHING/SUSPICIOUS/SAFE based on thresholds 0.7 and 0.4), and triggered_signals list."

**To set up Supabase:**
> "Set up Supabase integration in `backend/db/supabase_client.py`. Load SUPABASE_URL and SUPABASE_KEY from .env. Add a function `save_report(data: dict)` that inserts into the 'reports' table and returns the inserted row."

**To build the React dashboard:**
> "Build a React dashboard in `backend/dashboard/src/`. I need: (1) HomePage with a URL input and email textarea with an Analyze button that POST to /analyze, (2) ResultsPage showing a gauge chart of final_score, screenshot preview, and a signal breakdown table, (3) ReportsPage showing all past reports from GET /reports. Use a dark theme, modern design, recharts for the gauge."

**To wire up integration (Week 4):**
> "In `backend/api/main.py`, replace the stub /analyze endpoint. Import `analyze_url` from `vision.analyze` and `analyze_email` from `nlp.analyze`. Call both, pass results to `fuse_scores`, save to Supabase, return the full result."

### ⚠️ Things to tell Antigravity to NEVER do:
- "Do not edit anything in `vision/` or `nlp/`"
- "Do not change `docs/api_contract.md`"
- "Only commit to branch `dev/backend`"
- "Do not modify the function signatures in `vision/analyze.py` or `nlp/analyze.py`"

---

## Communication Protocol Between All Three of Us

| When | What to do |
|---|---|
| You change `api_contract.md` | Message the group BEFORE committing |
| Your module is ready for integration | Post in group: "✅ `analyze_url()` / `analyze_email()` is ready on `dev/vision` / `dev/nlp`" |
| You find a bug in someone else's output | Open a GitHub Issue, don't edit their code |
| Merge to main | Do a PR and tag the person whose code you're depending on |
