"""
PhishLens Vision — Login Form Detector
Detects login/credential-harvesting forms using two methods:
  1. DOM parsing (BeautifulSoup) — fast and accurate when HTML is available
  2. CV contour detection (OpenCV) — visual fallback for JS-rendered pages
"""

import re
import cv2
import numpy as np
import requests
from bs4 import BeautifulSoup
from dataclasses import dataclass
from typing import Optional


# --- DOM-based detection ---

PASSWORD_INPUT_TYPES = {"password"}
TEXT_INPUT_TYPES = {"text", "email", "tel", "number"}
SUBMIT_TYPES = {"submit", "button", "image"}

SUSPICIOUS_FIELD_NAMES = re.compile(
    r"(user|login|email|pass|pwd|credential|account|card|cvv|ssn|dob)",
    re.IGNORECASE
)


@dataclass
class FormAnalysis:
    has_login_form: bool
    has_password_field: bool
    field_names: list[str]
    num_forms: int
    detection_method: str


def _fetch_html(url: str, timeout: int = 10) -> Optional[str]:
    """Fetch raw HTML from URL."""
    try:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 Chrome/119.0.0.0 Safari/537.36"
            )
        }
        resp = requests.get(url, headers=headers, timeout=timeout,
                            verify=False, allow_redirects=True)
        resp.raise_for_status()
        return resp.text
    except Exception:
        return None


def detect_form_via_dom(url: str) -> FormAnalysis:
    """
    Parse HTML DOM to find login forms and credential input fields.
    """
    html = _fetch_html(url)
    if not html:
        return FormAnalysis(False, False, [], 0, "dom_failed")

    soup = BeautifulSoup(html, "html.parser")
    forms = soup.find_all("form")

    has_password = False
    field_names: list[str] = []

    for form in forms:
        inputs = form.find_all("input")
        for inp in inputs:
            inp_type = (inp.get("type") or "text").lower()
            inp_name = inp.get("name", "") or inp.get("id", "") or inp.get("placeholder", "")

            if inp_type in PASSWORD_INPUT_TYPES:
                has_password = True
                field_names.append("password")
            elif inp_type in TEXT_INPUT_TYPES:
                if SUSPICIOUS_FIELD_NAMES.search(inp_name):
                    field_names.append(inp_name.lower()[:20])

    has_login = has_password or len(field_names) >= 2

    return FormAnalysis(
        has_login_form=has_login,
        has_password_field=has_password,
        field_names=list(set(field_names)),
        num_forms=len(forms),
        detection_method="dom"
    )


# --- CV-based detection (visual fallback) ---

def detect_form_via_cv(screenshot_path: str) -> FormAnalysis:
    """
    Detect form-like rectangular structures in a screenshot using
    OpenCV contour detection. Used when DOM is not parseable.
    """
    img = cv2.imread(screenshot_path)
    if img is None:
        return FormAnalysis(False, False, [], 0, "cv_failed")

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    # Canny edge detection
    edges = cv2.Canny(gray, 50, 150)

    # Find contours
    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    h, w = gray.shape
    input_like_boxes = 0

    for cnt in contours:
        x, y, cw, ch = cv2.boundingRect(cnt)
        aspect_ratio = cw / (ch + 1e-6)
        area_ratio = (cw * ch) / (w * h)

        # Input fields are typically wide, short rectangles
        if 3 < aspect_ratio < 20 and 0.01 < area_ratio < 0.15:
            input_like_boxes += 1

    # Heuristic: 2+ input-like boxes = likely a form
    has_form = input_like_boxes >= 2

    return FormAnalysis(
        has_login_form=has_form,
        has_password_field=False,  # Can't distinguish type visually
        field_names=[],
        num_forms=1 if has_form else 0,
        detection_method="cv",
    )


def detect_login_form(url: str, screenshot_path: Optional[str] = None) -> dict:
    """
    Detect login forms — tries DOM first, falls back to CV if DOM fails.

    Args:
        url: Page URL for DOM-based detection
        screenshot_path: Path to screenshot for CV-based fallback

    Returns:
        {
            "has_login_form": bool,
            "has_password_field": bool,
            "form_fields": list[str],
            "num_forms": int,
            "detection_method": str
        }
    """
    result = detect_form_via_dom(url)

    # Fallback to CV if DOM detection failed or found nothing and screenshot available
    if not result.has_login_form and screenshot_path:
        cv_result = detect_form_via_cv(screenshot_path)
        if cv_result.has_login_form:
            result = cv_result

    return {
        "has_login_form": result.has_login_form,
        "has_password_field": result.has_password_field,
        "form_fields": result.field_names,
        "num_forms": result.num_forms,
        "detection_method": result.detection_method
    }


if __name__ == "__main__":
    import sys, json
    test_url = sys.argv[1] if len(sys.argv) > 1 else "https://login.microsoft.com"
    print(json.dumps(detect_login_form(test_url), indent=2))
