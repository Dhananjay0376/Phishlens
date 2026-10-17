"""
Unit tests for nlp.email_parser module.
"""

import pytest
from pathlib import Path
from nlp.email_parser.parser import parse_email_string, parse_eml_file

FIXTURES_DIR = Path(__file__).parent / "fixtures"


def test_parse_simple_email_headers():
    raw = (
        "From: John Doe <john@example.com>\n"
        "To: jane@example.com\n"
        "Subject: Meeting Tomorrow\n\n"
        "Hey Jane, let us meet at 10am."
    )
    result = parse_email_string(raw)
    assert result["subject"] == "Meeting Tomorrow"
    assert result["sender_name"] == "John Doe"
    assert result["sender_email"] == "john@example.com"
    assert result["sender_domain"] == "example.com"
    assert "meet at 10am" in result["body"]


def test_parse_links_from_text_and_html():
    raw = (
        "From: alerts@bank.com\n"
        "Subject: Notice\n"
        "Content-Type: text/html; charset=utf-8\n\n"
        "<html><body>Click <a href='https://bank-login.com/auth'>here</a> or visit http://bank.com directly.</body></html>"
    )
    result = parse_email_string(raw)
    assert "https://bank-login.com/auth" in result["links"]
    assert "http://bank.com" in result["links"]
    assert "Click here or visit" in result["body"]


def test_parse_plain_string_fallback():
    raw = "Just a plain body without email headers. Check https://phishing.site"
    result = parse_email_string(raw)
    assert result["subject"] == ""
    assert result["sender_email"] == ""
    assert "https://phishing.site" in result["links"]
    assert "plain body" in result["body"]


def test_parse_eml_fixture_urgent():
    fixture_path = FIXTURES_DIR / "phish_paypal_urgent.eml"
    result = parse_eml_file(str(fixture_path))
    assert "PayPal" in result["subject"]
    assert result["sender_email"] == "security-alerts@paypa1-update.com"
    assert result["sender_domain"] == "paypa1-update.com"
    assert "http://paypa1-verify.tk/login" in result["links"]
    assert "unusual activity" in result["body"]


