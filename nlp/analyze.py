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


def analyze_email(text: str, url: str = "") -> dict:
    """
    Analyzes email/message text and URL for phishing signals.
    Conforms to the stable API Contract for Role 2.

    Args:
        text: Raw email body or message text (can also be full RFC 2822 email)
        url:  URL found in the email (optional, if empty will extract from body)

    Returns:
        {
            "urgency_score": float,                # 0.0 to 1.0
            "impersonation_detected": str | None,  # Brand name or None
            "url_suspicion_score": float,          # 0.0 to 1.0
            "nlp_phishing_score": float,           # FINAL score 0.0 to 1.0
            # Extra diagnostic metadata:
            "sender_domain": str,
            "sender_domain_mismatch": bool,
            "matched_urgency_keywords": list[str],
            "extracted_urls": list[str]
        }
    """
    # 1. Parse text (handles both raw headers/body or plain string)
    parsed = parse_email_string(text)
    clean_body = parsed.get("body", "") or text
    subject = parsed.get("subject", "")
    sender_domain = parsed.get("sender_domain", "")

    # 2. Extract or use provided URL
    extracted_urls = parsed.get("links", [])
    target_url = url.strip()
    if not target_url and extracted_urls:
        target_url = extracted_urls[0]

    # 3. Urgency analysis
    urgency_res = detect_urgency(clean_body + " " + subject)
    urgency_score = urgency_res.get("urgency_score", 0.0)
    matched_keywords = urgency_res.get("matched_keywords", [])

    # 4. Brand impersonation analysis
    impersonation_res = detect_impersonation(clean_body, subject=subject)
    impersonation = impersonation_res.get("impersonation_detected")

    domain_mismatch = False
    if impersonation and sender_domain:
        domain_mismatch = detect_sender_domain_mismatch(impersonation, sender_domain)

    # 5. URL feature extraction
    url_score = 0.0
    url_features = {}
    if target_url:
        url_features = extract_url_features(target_url)
        url_score = url_features.get("url_suspicion_score", 0.0)
        if not impersonation and url_features.get("is_typosquatting") and url_features.get("closest_brand"):
            impersonation = url_features["closest_brand"].title()
            domain_mismatch = True

    # 6. Model prediction (DistilBERT or rule-based fallback)
    text_prob = None
    if not clean_body.strip() and target_url:
        # URL-only scan: avoid diluting URL suspicion with empty email-body weights
        final_score = round(min(max(float(url_score), 0.0), 1.0), 4)
    else:
        text_prob = classifier.predict(clean_body)
        final_score = calculate_nlp_phishing_score(
            text_prob=text_prob,
            url_score=url_score,
            urgency_score=urgency_score,
            domain_mismatch=domain_mismatch
        )
        # Confirmed typosquatted URL or brand-impersonating URL+mismatch should not be
        # dragged down to ~45% by a low text_prob on short emails.
        if url_features.get("is_typosquatting"):
            final_score = round(max(final_score, float(url_score)), 4)
        elif impersonation and domain_mismatch and url_score >= 0.50:
            final_score = round(min(1.0, max(final_score, url_score * 0.85 + 0.15)), 4)

    return {
        "urgency_score": round(float(urgency_score), 4),
        "impersonation_detected": impersonation,
        "url_suspicion_score": round(float(url_score), 4),
        "nlp_phishing_score": final_score,
        "sender_domain": sender_domain,
        "sender_domain_mismatch": domain_mismatch,
        "matched_urgency_keywords": matched_keywords,
        "extracted_urls": extracted_urls,
        "url_features": url_features,
        "text_classifier_prob": round(float(text_prob), 4) if text_prob is not None else None,
    }


def analyze_eml(filepath: str, url: str = "") -> dict:
    """Convenience wrapper to parse and analyze a .eml file directly."""
    with open(filepath, "rb") as f:
        raw_text = f.read().decode("utf-8", errors="replace")
    return analyze_email(raw_text, url)


if __name__ == "__main__":
    import sys
    import json

    sample_email = (
        "Subject: URGENT: Verify your PayPal account immediately!\n"
        "From: security-alerts@paypa1-update.com\n\n"
        "Dear Customer, unusual activity was detected on your account. "
        "Your account will be suspended within 24 hours. "
        "Click here immediately to confirm your details: http://paypa1-verify.tk/login"
    )

    print("Running PhishLens NLP analysis on test email...")
    result = analyze_email(sample_email)
    print(json.dumps(result, indent=2))

