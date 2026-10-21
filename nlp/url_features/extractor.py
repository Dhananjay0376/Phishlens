"""
PhishLens NLP — URL Feature Extractor
Extracts phishing-indicative features from a URL string.
"""

import os
import re
from urllib.parse import urlparse
from .constants import KNOWN_BRANDS, SUSPICIOUS_TLDS, SPECIAL_CHARS, MAX_SAFE_URL_LENGTH

_whois_cache: dict[str, int] = {}


def _get_domain_age_days(domain: str) -> int:
    """
    Returns domain age in days using WHOIS lookup.
    Returns -1 if lookup fails or when running in offline/fast mode.
    Caches results to avoid repeat queries.
    """
    if not domain or os.environ.get("PHISHLENS_FAST_MODE") == "1":
        return -1
    if domain in _whois_cache:
        return _whois_cache[domain]
    try:
        import socket
        # Set a short default socket timeout to prevent hanging on unreachable TLDs
        orig_timeout = socket.getdefaulttimeout()
        socket.setdefaulttimeout(2.0)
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
        finally:
            socket.setdefaulttimeout(orig_timeout)
    except Exception:
        pass
    _whois_cache[domain] = -1
    return -1


def _compute_string_similarity(s1: str, s2: str) -> float:
    """Compute string similarity using Levenshtein or difflib fallback."""
    try:
        from Levenshtein import ratio
        return float(ratio(s1, s2))
    except ImportError:
        import difflib
        return difflib.SequenceMatcher(None, s1, s2).ratio()


def _brand_similarity_score(domain: str) -> tuple[str, float]:
    """
    Compute max similarity between domain tokens and known brand names.
    Checks both full base domain and hyphen-delimited tokens (e.g. 'paypa1-update').
    Returns (closest_brand, similarity_score 0.0-1.0).
    """
    best_brand = ""
    best_score = 0.0
    # Strip subdomains — compare registrable domain part
    base = domain.split(".")[-2] if domain.count(".") >= 1 else domain
    candidates = [base] + [p for p in base.split("-") if len(p) >= 3]

    for cand in candidates:
        for brand in KNOWN_BRANDS:
            score = _compute_string_similarity(cand.lower(), brand.lower())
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
def extract_url_features(url: str) -> dict:
    """
    Extract all phishing-indicative features from a URL.

    Args:
        url: Full URL string

    Returns:
        {
            "domain": str,
            "domain_age_days": int,
            "brand_similarity_score": float,
            "closest_brand": str,
            "special_char_count": int,
            "subdomain_depth": int,
            "is_suspicious_tld": bool,
            "is_ip_url": bool,
            "is_url_too_long": bool,
            "url_suspicion_score": float    # Combined 0.0–1.0
        }
    """
    try:
        parsed = urlparse(url if "://" in url else "http://" + url)
        hostname = parsed.hostname or ""
    except Exception:
        hostname = ""

    domain = hostname
    age = _get_domain_age_days(domain)
    closest_brand, brand_sim = _brand_similarity_score(domain)
    special_chars = _count_special_chars(url)
    subdomain_depth = _get_subdomain_depth(hostname)
    suspicious_tld = _is_suspicious_tld(hostname)
    is_ip = _is_ip_address_url(hostname)
    too_long = _is_url_too_long(url)

    # Heuristic suspicion score
    score = 0.0
    score += brand_sim * 0.35
    score += min(special_chars / 10, 1.0) * 0.15
    score += min(subdomain_depth / 3, 1.0) * 0.10
    score += 0.20 if suspicious_tld else 0.0
    score += 0.15 if is_ip else 0.0
    score += 0.05 if too_long else 0.0
    if age != -1:
        score += max(0.0, (1.0 - age / 365)) * 0.20

    return {
        "domain": domain,
        "domain_age_days": age,
        "brand_similarity_score": brand_sim,
        "closest_brand": closest_brand,
        "special_char_count": special_chars,
        "subdomain_depth": subdomain_depth,
        "is_suspicious_tld": suspicious_tld,
        "is_ip_url": is_ip,
        "is_url_too_long": too_long,
        "url_suspicion_score": round(min(score, 1.0), 4)
    }


if __name__ == "__main__":
    import sys, json
    test = sys.argv[1] if len(sys.argv) > 1 else "http://paypa1-verify.tk/login"
    print(json.dumps(extract_url_features(test), indent=2))
