"""
Script to download brand logo templates for PhishLens logo detector.
Run this once to populate vision/logo_detector/brand_templates/
"""

import os
import requests
from pathlib import Path

TEMPLATES_DIR = Path(__file__).parent / "brand_templates"
TEMPLATES_DIR.mkdir(exist_ok=True)

# Official CDN / Wikipedia SVG sources (converted to PNG)
LOGO_SOURCES = {
    "microsoft_logo.png": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Microsoft_logo.svg/320px-Microsoft_logo.svg.png",
    "google_logo.png":    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/320px-Google_2015_logo.svg.png",
    "paypal_logo.png":    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/320px-PayPal.svg.png",
    "apple_logo.png":     "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/196px-Apple_logo_black.svg.png",
    "amazon_logo.png":    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/320px-Amazon_logo.svg.png",
    "netflix_logo.png":   "https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Netflix_2015_logo.svg/320px-Netflix_2015_logo.svg.png",
    "facebook_logo.png":  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Facebook_Logo_%282019%29.png/240px-Facebook_Logo_%282019%29.png",
    "twitter_logo.png":   "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Logo_of_Twitter.svg/292px-Logo_of_Twitter.svg.png",
    "linkedin_logo.png":  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/LinkedIn_logo_initials.png/240px-LinkedIn_logo_initials.png",
    "chase_logo.png":     "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Chase_logo_2007.svg/320px-Chase_logo_2007.svg.png",
}

def download_templates():
    headers = {"User-Agent": "PhishLens/1.0 (academic project)"}
    for filename, url in LOGO_SOURCES.items():
        dest = TEMPLATES_DIR / filename
        if dest.exists():
            print(f"  [skip] {filename} already exists")
            continue
        try:
            resp = requests.get(url, headers=headers, timeout=15)
            resp.raise_for_status()
            dest.write_bytes(resp.content)
            print(f"  [ok]   Downloaded {filename}")
        except Exception as e:
            print(f"  [err]  {filename}: {e}")

if __name__ == "__main__":
    print("Downloading brand logo templates...")
    download_templates()
    print("Done.")
