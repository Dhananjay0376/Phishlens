"""
PhishLens NLP — URL Feature Extractor
Extracts phishing-indicative features from a URL string.
"""

import re
from urllib.parse import urlparse
from .constants import KNOWN_BRANDS, SUSPICIOUS_TLDS, SPECIAL_CHARS, MAX_SAFE_URL_LENGTH

_whois_cache: dict[str, int] = {}


def _get_domain_age_days(domain: str) -> int:
    """
    Returns domain age in days using WHOIS lookup.
    Returns -1 if lookup fails. Caches results to avoid repeat queries.
    """
    if domain in _whois_cache:
        return _whois_cache[domain]
    try:
        import whois
        from datetime import datetime, timezone
        w = whois.whois(domain)
        creation = w.creation_date
        if isinstance(creation, list):
            creation = creation[0]
        if creation:
            if creation.tzinfo is None:
                creation = creation.replace(tzinfo=timezone.utc)
            age = (datetime.now(timezone.utc) - creation).days
            _whois_cache[domain] = age
            return age
    except Exception:
        pass
    _whois_cache[domain] = -1
    return -1

