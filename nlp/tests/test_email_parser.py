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
