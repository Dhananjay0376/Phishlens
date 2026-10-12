"""
PhishLens NLP — Phishing Classifier
Combines rule-based urgency/impersonation detection with
a DistilBERT-based text classifier for phishing email detection.
"""

import re
import os
import logging
from pathlib import Path
from typing import Optional
from .keywords import URGENCY_KEYWORDS, IMPERSONATION_KEYWORDS

logger = logging.getLogger(__name__)

MODEL_DIR = Path(__file__).parent.parent / "models"


def detect_urgency(text: str) -> dict:
    """
    Detect urgency/threat language patterns in email text using keyword matching.

    Args:
        text: Email body or subject text

    Returns:
        {
            "urgency_score": float,         # 0.0 to 1.0
            "matched_keywords": list[str]   # keywords found
        }
    """
    text_lower = text.lower()
    matched = [kw for kw in URGENCY_KEYWORDS if kw in text_lower]
    # Score: each keyword match adds weight, capped at 1.0
    score = min(len(matched) * 0.15, 1.0)
    return {
        "urgency_score": round(score, 4),
        "matched_keywords": matched
    }
