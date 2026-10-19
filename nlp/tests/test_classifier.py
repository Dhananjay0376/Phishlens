"""
Unit tests for nlp.classifier module.
"""

import pytest
from nlp.classifier.model import (
    detect_urgency,
    detect_impersonation,
    detect_sender_domain_mismatch,
    classifier
)


def test_detect_urgency_keywords():
    urgent_text = "Your account will be suspended within 24 hours. Verify immediately or face permanent termination!"
    result = detect_urgency(urgent_text)
    assert result["urgency_score"] > 0.20
    assert any("suspended" in kw or "immediately" in kw for kw in result["matched_keywords"])

    calm_text = "Here is the summary of our monthly quarterly review meeting."
    calm_result = detect_urgency(calm_text)
    assert calm_result["urgency_score"] == 0.0
    assert calm_result["matched_keywords"] == []


def test_detect_brand_impersonation():
    ms_text = "Please log in to your Microsoft Office 365 dashboard to view files."
    result = detect_impersonation(ms_text)
    assert result["impersonation_detected"] == "Microsoft"

    benign_text = "Let's organize a team lunch at the local cafe this Friday."
    result_benign = detect_impersonation(benign_text)
    assert result_benign["impersonation_detected"] is None


def test_sender_domain_mismatch():
    # Brand claims to be PayPal, domain is evil-phish.com
    assert detect_sender_domain_mismatch("PayPal", "evil-phish.com") is True

    # Brand claims to be PayPal, domain is service@paypal.com
    assert detect_sender_domain_mismatch("PayPal", "paypal.com") is False

    # Empty inputs
    assert detect_sender_domain_mismatch(None, "paypal.com") is False
    assert detect_sender_domain_mismatch("PayPal", "") is False


def test_classifier_fallback_prediction():
    urgent_sample = "Action required: Account suspended! Update your information within 24 hours."
    prob = classifier.predict(urgent_sample)
    assert 0.0 <= prob <= 1.0
    assert prob > 0.15

    benign_sample = "Just following up on yesterday's discussion regarding project timeline."
    prob_benign = classifier.predict(benign_sample)
    assert prob_benign < 0.20


