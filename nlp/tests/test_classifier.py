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
