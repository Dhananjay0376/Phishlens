"""
PhishLens NLP — URL Feature Extractor
Extracts phishing-indicative features from a URL string.
"""

import os
import re
from urllib.parse import urlparse
from .constants import (
    KNOWN_BRANDS,
    BRAND_DOMAINS,
    TOP_DOMAINS,
    MULTI_PART_TLDS,
    AUTH_HOST_KEYWORDS,
    SUSPICIOUS_TLDS,
    SPECIAL_CHARS,
    MAX_SAFE_URL_LENGTH,
)

_whois_cache: dict[str, int] = {}

_HOMOGLYPH_TRANS = str.maketrans({
    "0": "o",
    "1": "l",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t",
    "8": "b",
    "@": "a",
    "$": "s",
})

# Build normalized brand/domain lookup targets from KNOWN_BRANDS + TOP_DOMAINS
_BRAND_TARGETS: list[tuple[str, str]] = []
for _b in KNOWN_BRANDS:
    _BRAND_TARGETS.append((_b.lower(), _b))
for _dom in sorted(TOP_DOMAINS):
    _sld = _dom.split(".")[0].lower()
    if len(_sld) >= 4 and _sld not in {t[0] for t in _BRAND_TARGETS}:
        _BRAND_TARGETS.append((_sld, _sld))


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


def _get_registrable_domain(hostname: str) -> str:
    """Extract the registrable domain (e.g. 'microsoftonline.com' from 'login.microsoftonline.com')."""
    host = (hostname or "").lower().strip(".")
    parts = [p for p in host.split(".") if p]
    if len(parts) <= 2:
        return host
    last_two = ".".join(parts[-2:])
    if last_two in MULTI_PART_TLDS and len(parts) >= 3:
        return ".".join(parts[-3:])
    return last_two


def is_official_domain(hostname: str) -> bool:
    """Return True if hostname belongs to a known legitimate brand or top domain."""
    host = (hostname or "").lower().strip(".")
    if not host:
        return False
    reg = _get_registrable_domain(host)
    return host in TOP_DOMAINS or reg in TOP_DOMAINS


def _normalize_homoglyphs(text: str) -> str:
    """Normalize common visual lookalike characters (0->o, 1->l, rn->m, etc.)."""
    norm = text.lower().translate(_HOMOGLYPH_TRANS)
    return norm.replace("rn", "m").replace("vv", "w")


def _brand_similarity_score(domain: str) -> tuple[str, float]:
    """
    Compute max similarity between domain tokens and known brand/domain names.
    Returns ("", 0.0) for verified official domains so legitimate portals aren't penalized.
    Otherwise checks both raw and homoglyph-normalized tokens against KNOWN_BRANDS & TOP_DOMAINS.
    Returns (closest_brand, similarity_score 0.0-1.0).
    """
    if is_official_domain(domain):
        return "", 0.0

    best_brand = ""
    best_score = 0.0
    reg = _get_registrable_domain(domain)
    # Registrable label without TLD (e.g. 'login-micros0ftonline' or 'paypa1')
    base = reg.split(".")[0] if "." in reg else reg
    raw_tokens = [base] + [p for p in re.split(r"[-_.]", domain.lower()) if len(p) >= 3]

    # Include homoglyph-normalized variants (and '1'->'i' fallback for brands like 'microsoft'/'citibank')
    candidates: list[str] = []
    for tok in raw_tokens:
        candidates.append(tok)
        norm = _normalize_homoglyphs(tok)
        if norm != tok:
            candidates.append(norm)
        if "1" in tok:
            candidates.append(tok.replace("1", "i").translate(_HOMOGLYPH_TRANS))

    for cand in candidates:
        cand_lower = cand.lower()
        # Strip common auth/service affixes so compound tokens like 'g00gleaccounts'
        # or 'microsoftonline' match the core brand cleanly.
        stripped_variants = [cand_lower]
        for affix in sorted(AUTH_HOST_KEYWORDS | {"accounts", "online", "cloud", "service", "services", "app", "apps"}, key=len, reverse=True):
            if cand_lower.endswith(affix) and len(cand_lower) - len(affix) >= 4:
                stripped_variants.append(cand_lower[:-len(affix)])
            if cand_lower.startswith(affix) and len(cand_lower) - len(affix) >= 4:
                stripped_variants.append(cand_lower[len(affix):])

        for variant in stripped_variants:
            for target_lower, target_label in _BRAND_TARGETS:
                score = _compute_string_similarity(variant, target_lower)
                if score > best_score:
                    best_score = score
                    best_brand = target_label
                # Embedded brand inside a compound token (e.g. 'google' in 'googleaccounts')
                if len(target_lower) >= 5 and target_lower in variant and best_score < 0.90:
                    best_score = 0.90
                    best_brand = target_label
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
    is_official = is_official_domain(domain)
    age = _get_domain_age_days(domain)
    closest_brand, brand_sim = _brand_similarity_score(domain)
    is_typosquatting = (not is_official) and (brand_sim >= 0.80)
    special_chars = _count_special_chars(url)
    subdomain_depth = _get_subdomain_depth(hostname)
    suspicious_tld = _is_suspicious_tld(hostname)
    is_ip = _is_ip_address_url(hostname)
    too_long = _is_url_too_long(url)

    host_tokens = set(re.split(r"[-_.]", domain.lower()))
    has_auth_keyword = bool(host_tokens & AUTH_HOST_KEYWORDS)

    # Heuristic suspicion score
    score = 0.0
    if not is_official:
        if is_typosquatting:
            # High-confidence brand lookalike / homoglyph attack
            score += (brand_sim * 0.55) + 0.35
        else:
            score += brand_sim * 0.35

        score += min(special_chars / 10, 1.0) * 0.15
        score += min(subdomain_depth / 3, 1.0) * 0.10
        score += 0.20 if suspicious_tld else 0.0
        score += 0.15 if is_ip else 0.0
        score += 0.05 if too_long else 0.0
        if has_auth_keyword and ("-" in _get_registrable_domain(domain) or suspicious_tld):
            score += 0.10

        if age != -1:
            if age < 30:
                score += 0.40 + (0.15 if has_auth_keyword else 0.0)
            elif age < 90:
                score += 0.30 + (0.10 if has_auth_keyword else 0.0)
            else:
                score += max(0.0, (1.0 - age / 365)) * 0.20

    return {
        "domain": domain,
        "domain_age_days": age,
        "brand_similarity_score": brand_sim,
        "closest_brand": closest_brand,
        "is_official_domain": is_official,
        "is_typosquatting": is_typosquatting,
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
