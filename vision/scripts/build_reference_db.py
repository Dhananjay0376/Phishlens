"""
Build the reference screenshot database for visual similarity comparison.
Captures screenshots of legitimate brand login pages and saves their paths.
Run this once before using the similarity scorer.
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from vision.screenshotter.capture import capture_screenshot

REFERENCE_URLS = {
    "Microsoft": "https://login.microsoftonline.com",
    "Google":    "https://accounts.google.com/signin",
    "PayPal":    "https://www.paypal.com/signin",
    "Apple":     "https://appleid.apple.com/sign-in",
    "Amazon":    "https://www.amazon.com/ap/signin",
    "Chase":     "https://secure.chase.com/web/auth/dashboard",
    "Netflix":   "https://www.netflix.com/login",
    "Facebook":  "https://www.facebook.com/login",
    "LinkedIn":  "https://www.linkedin.com/login",
}

REFERENCE_DIR = Path(__file__).parent.parent / "similarity" / "reference_screenshots"
REFERENCE_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = Path(__file__).parent.parent / "similarity" / "reference_db.json"


def build():
    db = {}
    for brand, url in REFERENCE_URLS.items():
        print(f"Capturing {brand} ({url})...")
        out_path = str(REFERENCE_DIR / f"{brand.lower()}_reference.png")
        result = capture_screenshot(url, out_path)
        if result["success"]:
            db[brand] = f"{brand.lower()}_reference.png"
            print(f"  ✓ Saved: {out_path}")
        else:
            print(f"  ✗ Failed: {result.get('error')}")

    DB_PATH.write_text(json.dumps(db, indent=2))
    print(f"\nReference DB saved to {DB_PATH} with {len(db)} brands.")


if __name__ == "__main__":
    build()
