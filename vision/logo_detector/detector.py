"""
PhishLens Vision — Brand Logo Detector
Uses OpenCV template matching to detect unauthorized use of brand logos.
Supports: Microsoft, Google, PayPal, Apple, Amazon, Chase, Netflix, Facebook
"""

import json
import cv2
import numpy as np
from pathlib import Path
from PIL import Image
from dataclasses import dataclass, asdict
from typing import Optional


BRANDS_DIR = Path(__file__).parent / "brand_templates"
CUSTOM_BRANDS_META_PATH = BRANDS_DIR / "custom_brands.json"

# Known brands with their template filenames
BRAND_TEMPLATES = {
    "Microsoft": ["microsoft_logo.png", "microsoft_icon.png"],
    "Google":    ["google_logo.png", "google_icon.png"],
    "PayPal":    ["paypal_logo.png"],
    "Apple":     ["apple_logo.png"],
    "Amazon":    ["amazon_logo.png"],
    "Chase":     ["chase_logo.png"],
    "Netflix":   ["netflix_logo.png"],
    "Facebook":  ["facebook_logo.png"],
    "Twitter":   ["twitter_logo.png"],
    "LinkedIn":  ["linkedin_logo.png"],
}

MATCH_THRESHOLD = 0.75   # Minimum confidence to count as a match
SCALES = [0.5, 0.75, 1.0, 1.25, 1.5]  # Multi-scale matching


@dataclass
class LogoMatch:
    brand: str
    confidence: float
    bbox: tuple[int, int, int, int]  # x, y, w, h
    template_used: str


def _load_grayscale(path: Path) -> Optional[np.ndarray]:
    """Load image as grayscale numpy array."""
    if not path.exists():
        return None
    img = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
    return img


def _match_template_multiscale(
    page_gray: np.ndarray,
    template_gray: np.ndarray,
    scales: list[float] = SCALES
) -> tuple[float, tuple[int, int, int, int]]:
    """
    Multi-scale template matching.
    Returns (best_confidence, (x, y, w, h)) of best match location.
    """
    best_val = 0.0
    best_loc = (0, 0, 0, 0)
    th, tw = template_gray.shape[:2]

    for scale in scales:
        scaled_w = int(tw * scale)
        scaled_h = int(th * scale)
        if scaled_w < 10 or scaled_h < 10:
            continue
        if scaled_w > page_gray.shape[1] or scaled_h > page_gray.shape[0]:
            continue

        resized = cv2.resize(template_gray, (scaled_w, scaled_h))
        result = cv2.matchTemplate(page_gray, resized, cv2.TM_CCOEFF_NORMED)
        _, max_val, _, max_loc = cv2.minMaxLoc(result)

        if max_val > best_val:
            best_val = max_val
            best_loc = (max_loc[0], max_loc[1], scaled_w, scaled_h)

    return best_val, best_loc


def _load_custom_brand_names() -> dict[str, str]:
    """Load filename -> display brand name mapping for custom uploaded logos."""
    if CUSTOM_BRANDS_META_PATH.exists():
        try:
            return json.loads(CUSTOM_BRANDS_META_PATH.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def _iter_brand_templates() -> dict[str, list[str]]:
    """Combine built-in BRAND_TEMPLATES with any custom *_logo.png files in BRANDS_DIR."""
    combined = {k: list(v) for k, v in BRAND_TEMPLATES.items()}
    known_files = {fname for fnames in combined.values() for fname in fnames}
    custom_names = _load_custom_brand_names()
    if BRANDS_DIR.exists():
        for png in BRANDS_DIR.glob("*_logo.png"):
            if png.name not in known_files:
                brand_name = custom_names.get(
                    png.name,
                    png.stem.removesuffix("_logo").replace("_", " ").title(),
                )
                combined.setdefault(brand_name, []).append(png.name)
    return combined


def detect_logos(screenshot_path: str) -> dict:
    """
    Detect brand logos in a screenshot using multi-scale template matching.

    Args:
        screenshot_path: Absolute path to PNG screenshot

    Returns:
        {
            "logo_detected": str | None,       # Top brand detected
            "logo_confidence": float,          # Confidence of top match
            "bbox": list[int] | None,          # [x, y, w, h]
            "all_matches": list[dict]          # All brands detected above threshold
        }
    """
    page = cv2.imread(screenshot_path, cv2.IMREAD_GRAYSCALE)
    if page is None:
        return {
            "logo_detected": None,
            "logo_confidence": 0.0,
            "bbox": None,
            "all_matches": [],
            "error": f"Could not load image: {screenshot_path}"
        }

    matches: list[LogoMatch] = []

    for brand, filenames in _iter_brand_templates().items():
        best_brand_val = 0.0
        best_brand_loc = None
        best_template = None

        for fname in filenames:
            template_path = BRANDS_DIR / fname
            template = _load_grayscale(template_path)
            if template is None:
                continue

            confidence, loc = _match_template_multiscale(page, template)
            if confidence > best_brand_val:
                best_brand_val = confidence
                best_brand_loc = loc
                best_template = fname

        if best_brand_val >= MATCH_THRESHOLD and best_brand_loc:
            matches.append(LogoMatch(
                brand=brand,
                confidence=round(best_brand_val, 4),
                bbox=best_brand_loc,
                template_used=best_template
            ))

    matches.sort(key=lambda m: m.confidence, reverse=True)

    if matches:
        top = matches[0]
        return {
            "logo_detected": top.brand,
            "logo_confidence": top.confidence,
            "bbox": list(top.bbox),
            "all_matches": [asdict(m) for m in matches]
        }

    return {
        "logo_detected": None,
        "logo_confidence": 0.0,
        "bbox": None,
        "all_matches": []
    }


if __name__ == "__main__":
    import sys
    path = sys.argv[1] if len(sys.argv) > 1 else "test_screenshot.png"
    result = detect_logos(path)
    import json
    print(json.dumps(result, indent=2))
