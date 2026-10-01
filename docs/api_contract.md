# API Contract — PhishLens

> This document defines the **stable interface** between the three modules.
> Do NOT change function signatures without team approval.
> Last updated: 2026-10-02

---

## Vision Module → Backend

**File**: `vision/analyze.py`
**Function**: `analyze_url(url: str) -> dict`

```python
def analyze_url(url: str) -> dict:
    """
    Captures screenshot of URL, detects brand logos,
    login forms, and computes visual similarity score.

    Args:
        url: Full URL string including scheme (https://)

    Returns:
        {
            "logo_detected": str | None,       # Brand name or None
            "logo_confidence": float,          # 0.0 to 1.0
            "has_login_form": bool,            # True if login form found
            "form_fields": list[str],          # ["email", "password", ...]
            "similarity_score": float,         # Visual similarity to legit page
            "visual_phishing_score": float,    # FINAL score 0.0 to 1.0
            "screenshot_path": str             # Absolute path to PNG
        }
    """
```

---

## NLP Module → Backend

**File**: `nlp/analyze.py`
**Function**: `analyze_email(text: str, url: str) -> dict`

```python
def analyze_email(text: str, url: str) -> dict:
    """
    Analyzes email/message text and URL for phishing signals.

    Args:
        text: Raw email body or message text
        url:  URL found in the email

    Returns:
        {
            "urgency_score": float,            # 0.0 to 1.0
            "impersonation_detected": str | None,  # Brand name or None
            "url_suspicion_score": float,      # 0.0 to 1.0
            "nlp_phishing_score": float        # FINAL score 0.0 to 1.0
        }
    """
```

---

## Backend Fusion Output

**File**: `backend/fusion/scorer.py`
**Function**: `fuse_scores(vision_result: dict, nlp_result: dict) -> dict`

```python
def fuse_scores(vision_result: dict, nlp_result: dict) -> dict:
    """
    Combines vision and NLP scores into a final verdict.

    Returns:
        {
            "final_score": float,              # 0.0 to 1.0
            "verdict": str,                    # "SAFE" | "SUSPICIOUS" | "PHISHING"
            "triggered_signals": list[str]     # What fired
        }
    """
```

**Thresholds**:
- `final_score >= 0.7` → `PHISHING`
- `0.4 <= final_score < 0.7` → `SUSPICIOUS`
- `final_score < 0.4` → `SAFE`
