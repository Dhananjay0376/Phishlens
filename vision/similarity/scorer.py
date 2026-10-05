"""
PhishLens Vision — Visual Similarity Scorer
Compares a suspicious page screenshot against a reference database of
legitimate brand login pages using perceptual hashing and SSIM.
"""

import json
import cv2
import numpy as np
import imagehash
from pathlib import Path
from PIL import Image
try:
    from skimage.metrics import structural_similarity as ssim
except ImportError:
    ssim = None
from typing import Optional


REFERENCE_DB_PATH = Path(__file__).parent / "reference_db.json"
REFERENCE_IMGS_DIR = Path(__file__).parent / "reference_screenshots"

# Weights for final similarity score
HASH_WEIGHT = 0.4
SSIM_WEIGHT = 0.6

# Hash similarity threshold (0 = identical, 64 = completely different for pHash)
HASH_MAX_DISTANCE = 64


def _load_reference_db() -> dict:
    """Load brand → reference screenshot path mapping."""
    if REFERENCE_DB_PATH.exists():
        return json.loads(REFERENCE_DB_PATH.read_text())
    return {}


def _phash_similarity(img1_path: str, img2_path: str) -> float:
    """
    Compute perceptual hash similarity between two images.
    Returns 0.0 (different) to 1.0 (identical).
    """
    try:
        hash1 = imagehash.phash(Image.open(img1_path))
        hash2 = imagehash.phash(Image.open(img2_path))
        distance = hash1 - hash2
        return 1.0 - (distance / HASH_MAX_DISTANCE)
    except Exception:
        return 0.0


def _ssim_similarity(img1_path: str, img2_path: str,
                      resize_to: tuple[int, int] = (640, 400)) -> float:
    """
    Compute SSIM (Structural Similarity Index) between two images.
    Both images are resized to same dimensions before comparison.
    Returns 0.0 to 1.0.
    """
    try:
        img1 = cv2.imread(img1_path, cv2.IMREAD_GRAYSCALE)
        img2 = cv2.imread(img2_path, cv2.IMREAD_GRAYSCALE)
        if img1 is None or img2 is None:
            return 0.0

        img1 = cv2.resize(img1, resize_to)
        img2 = cv2.resize(img2, resize_to)

        if ssim is not None:
            score, _ = ssim(img1, img2, full=True)
            return max(0.0, float(score))
        else:
            # Fallback to OpenCV normalized correlation when skimage is absent
            res = cv2.matchTemplate(img1, img2, cv2.TM_CCOEFF_NORMED)
            return max(0.0, float(res[0][0]))
    except Exception:
        return 0.0


def compute_similarity(
    screenshot_path: str,
    reference_path: str
) -> dict:
    """
    Compute combined visual similarity between screenshot and reference image.

    Returns:
        {
            "phash_similarity": float,
            "ssim_similarity": float,
            "combined_similarity": float
        }
    """
    phash_sim = _phash_similarity(screenshot_path, reference_path)
    ssim_sim = _ssim_similarity(screenshot_path, reference_path)
    combined = (HASH_WEIGHT * phash_sim) + (SSIM_WEIGHT * ssim_sim)

    return {
        "phash_similarity": round(phash_sim, 4),
        "ssim_similarity": round(ssim_sim, 4),
        "combined_similarity": round(combined, 4)
    }


def find_best_brand_match(screenshot_path: str) -> dict:
    """
    Compare screenshot against all reference brand pages.
    Returns the best-matching brand and similarity score.

    Args:
        screenshot_path: Path to suspicious page screenshot

    Returns:
        {
            "matched_brand": str | None,
            "similarity_score": float,
            "all_brand_scores": dict[str, float]
        }
    """
    reference_db = _load_reference_db()
    if not reference_db:
        return {
            "matched_brand": None,
            "similarity_score": 0.0,
            "all_brand_scores": {},
            "warning": "Reference DB empty. Run scripts/build_reference_db.py first."
        }

    scores: dict[str, float] = {}

    for brand, ref_path in reference_db.items():
        ref_full_path = REFERENCE_IMGS_DIR / ref_path
        if not ref_full_path.exists():
            continue
        sim = compute_similarity(screenshot_path, str(ref_full_path))
        scores[brand] = sim["combined_similarity"]

    if not scores:
        return {"matched_brand": None, "similarity_score": 0.0, "all_brand_scores": {}}

    best_brand = max(scores, key=scores.get)
    return {
        "matched_brand": best_brand,
        "similarity_score": scores[best_brand],
        "all_brand_scores": scores
    }


if __name__ == "__main__":
    import sys, json as _json
    if len(sys.argv) < 3:
        print("Usage: python scorer.py <screenshot.png> <reference.png>")
        sys.exit(1)
    result = compute_similarity(sys.argv[1], sys.argv[2])
    print(_json.dumps(result, indent=2))
