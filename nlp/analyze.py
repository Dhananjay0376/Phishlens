"""
PhishLens NLP — Unified Analysis Pipeline
Orchestrates email parsing, URL feature extraction, and text classification
to produce a combined NLP phishing risk score.
"""

import logging
from typing import Optional
from .email_parser.parser import parse_email_string, parse_eml_file
from .url_features.extractor import extract_url_features
from .classifier.model import (
    classifier,
    detect_urgency,
    detect_impersonation,
    detect_sender_domain_mismatch
)

logger = logging.getLogger(__name__)

# Scoring weights for NLP risk synthesis
WEIGHT_TEXT_CLASSIFIER = 0.40
WEIGHT_URL_SUSPICION   = 0.35
WEIGHT_URGENCY_SIGNALS = 0.15
WEIGHT_DOMAIN_MISMATCH = 0.10


def calculate_nlp_phishing_score(
    text_prob: float,
    url_score: float,
    urgency_score: float,
    domain_mismatch: bool
) -> float:
    """
    Compute weighted aggregate NLP phishing probability score (0.0 to 1.0).
    """
    score = (
        (text_prob * WEIGHT_TEXT_CLASSIFIER) +
        (url_score * WEIGHT_URL_SUSPICION) +
        (urgency_score * WEIGHT_URGENCY_SIGNALS) +
        (0.10 if domain_mismatch else 0.0)
    )
    return round(min(max(score, 0.0), 1.0), 4)
