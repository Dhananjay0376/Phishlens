"""
Unit tests for nlp.url_features module.
"""

import pytest
from nlp.url_features.extractor import extract_url_features
from nlp.url_features.extractor import _brand_similarity_score, _is_suspicious_tld, _is_ip_address_url


def test_brand_similarity_detection():
    # Typosquatted domain
    brand, score = _brand_similarity_score("paypa1.com")
    assert brand.lower() == "paypal"
    assert score > 0.80

    # Clean domain
    brand, score = _brand_similarity_score("randomblog.org")
    assert score < 0.70


def test_suspicious_tld_and_ip():
    assert _is_suspicious_tld("phish-update.tk") is True
    assert _is_suspicious_tld("service.xyz") is True
    assert _is_suspicious_tld("google.com") is False

    assert _is_ip_address_url("192.168.1.1") is True
    assert _is_ip_address_url("login.paypal.com") is False

