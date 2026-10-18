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
