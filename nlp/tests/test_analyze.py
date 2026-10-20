"""
Integration tests for nlp.analyze module and API contract compliance.
"""

import pytest
from pathlib import Path
from nlp.analyze import analyze_email, analyze_eml

FIXTURES_DIR = Path(__file__).parent / "fixtures"


def test_analyze_email_api_contract_structure():
    sample = "Subject: Hello\n\nHow are you today?"
    result = analyze_email(sample, "https://example.com")

    # Strict check against docs/api_contract.md
    assert "urgency_score" in result
    assert "impersonation_detected" in result
    assert "url_suspicion_score" in result
    assert "nlp_phishing_score" in result

    assert isinstance(result["urgency_score"], float)
    assert result["impersonation_detected"] is None or isinstance(result["impersonation_detected"], str)
    assert isinstance(result["url_suspicion_score"], float)
    assert isinstance(result["nlp_phishing_score"], float)
    assert 0.0 <= result["nlp_phishing_score"] <= 1.0
