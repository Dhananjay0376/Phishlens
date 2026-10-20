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


def test_analyze_email_high_risk_phishing():
    phish_email = (
        "Subject: Urgent security alert: Your PayPal account has been locked\n"
        "From: service@paypa1-security.tk\n\n"
        "Dear customer, unauthorized access detected. Verify immediately within 24 hours "
        "or account suspended. Click: http://paypa1-update.tk/login"
    )
    result = analyze_email(phish_email)
    assert result["impersonation_detected"] == "PayPal"
    assert result["urgency_score"] > 0.20
    assert result["url_suspicion_score"] > 0.40
    assert result["sender_domain_mismatch"] is True
    assert result["nlp_phishing_score"] >= 0.45


def test_analyze_email_clean_communication():
    clean_email = (
        "Subject: Team Sync Agenda\n"
        "From: coworker@company.com\n\n"
        "Hey everyone, please find the agenda for tomorrow's standup meeting."
    )
    result = analyze_email(clean_email, "https://company.com/wiki/agenda")
    assert result["impersonation_detected"] is None
    assert result["urgency_score"] == 0.0
    assert result["url_suspicion_score"] < 0.20
    assert result["nlp_phishing_score"] < 0.20


def test_analyze_eml_fixtures():
    phish_path = FIXTURES_DIR / "phish_paypal_urgent.eml"
    legit_path = FIXTURES_DIR / "legit_newsletter.eml"

    phish_res = analyze_eml(str(phish_path))
    legit_res = analyze_eml(str(legit_path))

    assert phish_res["nlp_phishing_score"] > legit_res["nlp_phishing_score"]
    assert phish_res["impersonation_detected"] == "PayPal"
    assert legit_res["impersonation_detected"] is None


