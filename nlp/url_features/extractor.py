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


def _brand_similarity_score(domain: str) -> tuple[str, float]:
    """
    Compute max Levenshtein similarity between domain and known brand names.
    Returns (closest_brand, similarity_score 0.0-1.0).
    """
    from Levenshtein import ratio
    best_brand = ""
    best_score = 0.0
    # Strip subdomains — compare only registrable domain part
    base = domain.split(".")[-2] if domain.count(".") >= 1 else domain
    for brand in KNOWN_BRANDS:
        score = ratio(base.lower(), brand.lower())
        if score > best_score:
            best_score = score
            best_brand = brand
    return best_brand, round(best_score, 4)


def _count_special_chars(url: str) -> int:
    """Count the number of suspicious special characters in the URL."""
    return sum(1 for ch in url if ch in SPECIAL_CHARS)


def _get_subdomain_depth(hostname: str) -> int:
    """Return subdomain depth (number of dots minus 1 for TLD)."""
    parts = hostname.split(".")
    return max(0, len(parts) - 2)
def _is_suspicious_tld(hostname: str) -> bool:
    """Check if the domain uses a TLD commonly associated with phishing."""
    for tld in SUSPICIOUS_TLDS:
        if hostname.lower().endswith(tld):
            return True
    return False


def _is_ip_address_url(hostname: str) -> bool:
    """Return True if URL uses a raw IP instead of a domain name."""
    ip_pattern = re.compile(
        r"^(\d{1,3}\.){3}\d{1,3}$"
    )
    return bool(ip_pattern.match(hostname))


def _is_url_too_long(url: str) -> bool:
    """Flag URLs longer than MAX_SAFE_URL_LENGTH as suspicious."""
    return len(url) > MAX_SAFE_URL_LENGTH
