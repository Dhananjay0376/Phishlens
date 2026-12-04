"""
PhishLens Vision Module — Unified Analysis Pipeline
Entry point: analyze_url(url) -> dict

Orchestrates:
  1. Screenshot capture (Playwright)
  2. Logo detection (OpenCV template matching)
  3. Login form detection (DOM + CV)
  4. Visual similarity scoring (pHash + SSIM)
  5. Final visual phishing score computation
"""

import os
import sys
import re
import json
import argparse
from pathlib import Path
from urllib.parse import urlparse

# Allow running from project root
sys.path.insert(0, str(Path(__file__).parent.parent))

from vision.screenshotter.capture import capture_screenshot
from vision.logo_detector.detector import detect_logos
from vision.form_detector.detector import detect_login_form
from vision.similarity.scorer import REFERENCE_DB_PATH, find_best_brand_match

CUSTOM_PORTALS_PATH = REFERENCE_DB_PATH.parent / "custom_portals.json"


def _is_registered_portal_domain(hostname: str) -> bool:
    """Check if hostname matches a user-registered legitimate internal portal."""
    if not hostname or not CUSTOM_PORTALS_PATH.exists():
        return False
    try:
        portals = json.loads(CUSTOM_PORTALS_PATH.read_text(encoding="utf-8"))
        host = hostname.lower()
        return any(host == p or host.endswith(f".{p}") for p in portals)
    except Exception:
        return False

try:
    from nlp.url_features.extractor import is_official_domain
    from nlp.url_features.constants import KNOWN_BRANDS
except ImportError:
    def is_official_domain(hostname: str) -> bool:
        return False
    KNOWN_BRANDS = []


# --- Scoring weights ---
W_LOGO      = 0.35   # Logo detection contributes 35%
W_FORM      = 0.25   # Login form detection contributes 25%
W_SIMILARITY = 0.40  # Visual similarity contributes 40%
W_DOM_MISMATCH = 0.30  # Page title claims a brand not in the URL domain

_GENERIC_TITLE_WORDS = {
    "account", "accounts", "login", "signin", "sign", "portal", "home",
    "welcome", "your", "online", "web", "app", "service", "dashboard", "auth",
}


def _detect_dom_brand_mismatch(target_url: str, page_title: str) -> tuple[bool, str | None]:
    """
    Compare the rendered page <title> against the URL hostname to catch
    impersonation of unlisted brands as well as known brands.
    """
    if not page_title or not target_url:
        return False, None
    hostname = (urlparse(target_url).hostname or "").lower()
    if not hostname or is_official_domain(hostname) or _is_registered_portal_domain(hostname):
        return False, None

    title_lower = page_title.lower()
    # 1. Check known brands in page title
    for brand in KNOWN_BRANDS:
        if brand in title_lower and brand not in hostname:
            return True, brand.title()

    # 2. Brand-agnostic extraction from common auth title patterns
    patterns = [
        r"(?:sign\s*in|log\s*in)\s+to\s+(?:your\s+)?([a-z0-9][a-z0-9\s&.-]{2,24})",
        r"^([a-z0-9][a-z0-9\s&.-]{2,24})\s*(?:-|–|\||:)\s*(?:sign\s*in|log\s*in|login|account|portal)",
        r"^([a-z0-9][a-z0-9&.-]{2,20})\s+(?:login|sign\s*in|portal)\b",
    ]
    for pat in patterns:
        m = re.search(pat, title_lower)
        if m:
            candidate = m.group(1).strip(" -:|.")
            first_word = re.split(r"\s+", candidate)[0]
            if (
                len(first_word) >= 3
                and first_word not in _GENERIC_TITLE_WORDS
                and first_word not in hostname
            ):
                return True, candidate.title()

    return False, None


def _compute_visual_score(
    logo_confidence: float,
    has_login_form: bool,
    similarity_score: float,
    dom_brand_mismatch: bool = False,
) -> float:
    """
    Combine individual signals into a final visual phishing score (0.0–1.0).

    High score = visually looks like a cloned phishing page.
    """
    logo_score = logo_confidence                      # 0.0–1.0
    form_score = 1.0 if has_login_form else 0.0      # binary
    sim_score  = similarity_score                     # 0.0–1.0

    combined = (
        W_LOGO       * logo_score  +
        W_FORM       * form_score  +
        W_SIMILARITY * sim_score   +
        (W_DOM_MISMATCH if dom_brand_mismatch else 0.0)
    )
    return round(min(combined, 1.0), 4)


def analyze_url(url: str) -> dict:
    """
    Full visual analysis of a URL for phishing detection.

    Args:
        url: Target URL (must include scheme, e.g. https://)

    Returns:
        {
            "url": str,
            "logo_detected": str | None,
            "logo_confidence": float,
            "has_login_form": bool,
            "form_fields": list[str],
            "similarity_score": float,
            "matched_brand": str | None,
            "visual_phishing_score": float,
            "screenshot_path": str | None,
            "error": str | None
        }
    """
    result = {
        "url": url,
        "logo_detected": None,
        "logo_confidence": 0.0,
        "has_login_form": False,
        "form_fields": [],
        "similarity_score": 0.0,
        "matched_brand": None,
        "dom_brand_mismatch": False,
        "dom_claimed_brand": None,
        "visual_phishing_score": 0.0,
        "screenshot_path": None,
        "error": None
    }

    # Step 1: Screenshot
    print(f"[1/4] Capturing screenshot: {url}")
    shot = capture_screenshot(url)
    if not shot["success"]:
        result["error"] = f"Screenshot failed: {shot.get('error')}"
        return result

    screenshot_path = shot["screenshot_path"]
    result["screenshot_path"] = screenshot_path

    # Step 2: Logo detection
    print(f"[2/4] Detecting logos...")
    logo_result = detect_logos(screenshot_path)
    result["logo_detected"] = logo_result.get("logo_detected")
    result["logo_confidence"] = logo_result.get("logo_confidence", 0.0)

    # Step 3: Form detection
    print(f"[3/4] Detecting login forms...")
    form_result = detect_login_form(url, screenshot_path)
    result["has_login_form"] = form_result.get("has_login_form", False)
    result["form_fields"] = form_result.get("form_fields", [])

    # Step 4: Visual similarity
    print(f"[4/4] Computing visual similarity...")
    sim_result = find_best_brand_match(screenshot_path)
    result["matched_brand"] = sim_result.get("matched_brand")
    result["similarity_score"] = sim_result.get("similarity_score", 0.0)

    # DOM brand vs URL domain mismatch check
    final_url = shot.get("final_url") or url
    page_title = shot.get("page_title") or ""
    dom_mismatch, claimed_brand = _detect_dom_brand_mismatch(final_url, page_title)
    result["dom_brand_mismatch"] = dom_mismatch
    result["dom_claimed_brand"] = claimed_brand

    # Official verified domains and registered portals should not be flagged for looking like themselves
    final_host = (urlparse(final_url).hostname or "").lower()
    if is_official_domain(final_host) or _is_registered_portal_domain(final_host):
        result["visual_phishing_score"] = 0.0
    else:
        result["visual_phishing_score"] = _compute_visual_score(
            logo_confidence=result["logo_confidence"],
            has_login_form=result["has_login_form"],
            similarity_score=result["similarity_score"],
            dom_brand_mismatch=dom_mismatch,
        )

    return result


def main():
    parser = argparse.ArgumentParser(description="PhishLens Visual Analyzer")
    parser.add_argument("--url", required=True, help="URL to analyze")
    parser.add_argument("--json", action="store_true", help="Output as JSON")
    args = parser.parse_args()

    result = analyze_url(args.url)

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print("\n" + "="*50)
        print(f"  PhishLens Vision Report")
        print("="*50)
        print(f"  URL             : {result['url']}")
        print(f"  Logo Detected   : {result['logo_detected']} ({result['logo_confidence']:.0%})")
        print(f"  Login Form      : {'Yes' if result['has_login_form'] else 'No'}")
        print(f"  Form Fields     : {', '.join(result['form_fields']) or 'none'}")
        print(f"  Visual Similarity: {result['similarity_score']:.0%} → {result['matched_brand']}")
        print(f"  Visual Score    : {result['visual_phishing_score']:.0%}")
        verdict = "🔴 PHISHING" if result['visual_phishing_score'] > 0.7 \
            else "🟡 SUSPICIOUS" if result['visual_phishing_score'] > 0.4 \
            else "🟢 SAFE"
        print(f"  Verdict         : {verdict}")
        print("="*50)


if __name__ == "__main__":
    main()
