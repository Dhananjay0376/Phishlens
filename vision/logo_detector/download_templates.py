"""
Script to download brand logo templates for PhishLens logo detector.
Run this once to populate vision/logo_detector/brand_templates/
"""

import os
import requests
from pathlib import Path

TEMPLATES_DIR = Path(__file__).parent / "brand_templates"
TEMPLATES_DIR.mkdir(exist_ok=True)

# Official CDN / Wikipedia PNG sources (standard thumbnail widths) + Google favicon fallback
LOGO_SOURCES = {
    "microsoft_logo.png": ("https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Microsoft_logo.svg/250px-Microsoft_logo.svg.png", "microsoft.com"),
    "google_logo.png":    ("https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/250px-Google_2015_logo.svg.png", "google.com"),
    "paypal_logo.png":    ("https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/250px-PayPal.svg.png", "paypal.com"),
    "apple_logo.png":     ("https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/250px-Apple_logo_black.svg.png", "apple.com"),
    "amazon_logo.png":    ("https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/250px-Amazon_logo.svg.png", "amazon.com"),
    "netflix_logo.png":   ("https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Netflix_2015_logo.svg/250px-Netflix_2015_logo.svg.png", "netflix.com"),
    "facebook_logo.png":  ("https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Facebook_Logo_%282019%29.png/250px-Facebook_Logo_%282019%29.png", "facebook.com"),
    "twitter_logo.png":   ("https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Logo_of_Twitter.svg/250px-Logo_of_Twitter.svg.png", "twitter.com"),
    "linkedin_logo.png":  ("https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/LinkedIn_logo_initials.png/250px-LinkedIn_logo_initials.png", "linkedin.com"),
    "chase_logo.png":     ("https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Chase_logo_2007.svg/250px-Chase_logo_2007.svg.png", "chase.com"),
}

def download_templates():
    headers = {"User-Agent": "PhishLens/1.0 (academic project)"}
    for filename, (url, domain) in LOGO_SOURCES.items():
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
            fallback_url = f"https://www.google.com/s2/favicons?domain={domain}&sz=256"
            try:
                resp = requests.get(fallback_url, headers=headers, timeout=15)
                resp.raise_for_status()
                dest.write_bytes(resp.content)
                print(f"  [ok]   Downloaded {filename} (favicon fallback)")
            except Exception as e2:
                print(f"  [err]  {filename}: {e} | fallback: {e2}")

if __name__ == "__main__":
    print("Downloading brand logo templates...")
    download_templates()
    print("Done.")
