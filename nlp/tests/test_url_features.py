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


def test_extract_url_features_composite_score():
    # Dangerous phishing URL
    phish = extract_url_features("http://paypa1-update.tk/login/verify.php?token=123")
    assert phish["brand_similarity_score"] > 0.8
    assert phish["is_suspicious_tld"] is True
    assert phish["url_suspicion_score"] >= 0.50

    # Benign URL
    legit = extract_url_features("https://github.com/Dhananjay0376/Phishlens")
    assert legit["is_suspicious_tld"] is False
    assert legit["is_ip_url"] is False
    assert legit["url_suspicion_score"] < 0.40


def test_official_vs_lookalike_microsoft():
    official = extract_url_features("https://login.microsoftonline.com")
    assert official["is_official_domain"] is True
    assert official["is_typosquatting"] is False
    assert official["url_suspicion_score"] < 0.10

    lookalike = extract_url_features("https://login-micros0ftonline.com")
    assert lookalike["is_official_domain"] is False
    assert lookalike["is_typosquatting"] is True
    assert lookalike["url_suspicion_score"] >= 0.70


def test_unlisted_top_domain_lookalike():
    # hdfcbank is in TOP_DOMAINS (not in KNOWN_BRANDS)
    official = extract_url_features("https://netbanking.hdfcbank.com")
    assert official["is_official_domain"] is True
    assert official["url_suspicion_score"] == 0.0

    spoof = extract_url_features("https://hdfcbank-1ogin.com")
    assert spoof["is_official_domain"] is False
    assert spoof["is_typosquatting"] is True
    assert spoof["url_suspicion_score"] >= 0.70


def test_compound_google_lookalike_and_email_url_floor():
    from nlp.analyze import analyze_email

    g_lookalike = extract_url_features("https://signin-g00gleaccounts.com")
    assert g_lookalike["is_typosquatting"] is True
    assert g_lookalike["url_suspicion_score"] >= 0.85

    email = (
        "From: billing-notice@app-d0cusign-secure.com\n"
        "Subject: Action Required: Envelope #8841 expires in 2 hours\n\n"
        "Your DocuSign agreement requires immediate signature to avoid service suspension.\n"
        "Review and sign here: https://app-d0cusign-secure.com/review/doc-8841"
    )
    res = analyze_email(email, "https://app-d0cusign-secure.com/review/doc-8841")
    assert res["nlp_phishing_score"] >= 0.80


