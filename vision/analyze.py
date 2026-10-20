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
import json
import argparse
from pathlib import Path

# Allow running from project root
sys.path.insert(0, str(Path(__file__).parent.parent))

from vision.screenshotter.capture import capture_screenshot
from vision.logo_detector.detector import detect_logos
from vision.form_detector.detector import detect_login_form
from vision.similarity.scorer import find_best_brand_match


# --- Scoring weights ---
W_LOGO      = 0.35   # Logo detection contributes 35%
W_FORM      = 0.25   # Login form detection contributes 25%
W_SIMILARITY = 0.40  # Visual similarity contributes 40%


def _compute_visual_score(
    logo_confidence: float,
    has_login_form: bool,
    similarity_score: float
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
        W_SIMILARITY * sim_score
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

    # Final score
    result["visual_phishing_score"] = _compute_visual_score(
        logo_confidence=result["logo_confidence"],
        has_login_form=result["has_login_form"],
        similarity_score=result["similarity_score"]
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
