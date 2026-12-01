"""
PhishLens Vision — Unit Tests
Run with: pytest vision/tests/ -v
"""

import pytest
import sys
from pathlib import Path
from unittest.mock import patch, MagicMock

sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from vision.screenshotter.capture import capture_screenshot
from vision.logo_detector.detector import detect_logos
from vision.form_detector.detector import detect_login_form
from vision.similarity.scorer import compute_similarity, find_best_brand_match
from vision.analyze import analyze_url, _compute_visual_score


# --- Scoring unit tests (no I/O needed) ---

class TestVisualScoring:
    def test_all_signals_high(self):
        score = _compute_visual_score(
            logo_confidence=0.95,
            has_login_form=True,
            similarity_score=0.90
        )
        assert score > 0.7, "Should be PHISHING with all signals high"

    def test_no_signals(self):
        score = _compute_visual_score(
            logo_confidence=0.0,
            has_login_form=False,
            similarity_score=0.0
        )
        assert score == 0.0

    def test_only_form(self):
        score = _compute_visual_score(0.0, True, 0.0)
        assert 0.0 < score <= 0.25

    def test_score_capped_at_one(self):
        score = _compute_visual_score(1.0, True, 1.0)
        assert score <= 1.0


# --- Logo detector tests ---

class TestLogoDetector:
    def test_missing_image_returns_none(self):
        result = detect_logos("/nonexistent/path/image.png")
        assert result["logo_detected"] is None
        assert "error" in result

    def test_result_has_required_keys(self):
        result = detect_logos("/nonexistent/path/image.png")
        for key in ["logo_detected", "logo_confidence", "bbox", "all_matches"]:
            assert key in result


# --- Form detector tests ---

class TestFormDetector:
    def test_result_structure(self):
        with patch("vision.form_detector.detector._fetch_html", return_value=None):
            result = detect_login_form("http://example.com")
        for key in ["has_login_form", "has_password_field", "form_fields",
                    "num_forms", "detection_method"]:
            assert key in result

    def test_password_field_detection(self):
        fake_html = """
        <html><body>
          <form>
            <input type="email" name="email"/>
            <input type="password" name="password"/>
            <input type="submit" value="Login"/>
          </form>
        </body></html>
        """
        with patch("vision.form_detector.detector._fetch_html", return_value=fake_html):
            result = detect_login_form("http://phishing-site.com")
        assert result["has_login_form"] is True
        assert result["has_password_field"] is True

    def test_no_form_in_html(self):
        fake_html = "<html><body><p>Hello world</p></body></html>"
        with patch("vision.form_detector.detector._fetch_html", return_value=fake_html):
            result = detect_login_form("http://safe-site.com")
        assert result["has_login_form"] is False


# --- Analyze URL integration test (mocked) ---

class TestAnalyzePipeline:
    @patch("vision.analyze.capture_screenshot")
    @patch("vision.analyze.detect_logos")
    @patch("vision.analyze.detect_login_form")
    @patch("vision.analyze.find_best_brand_match")
    def test_full_pipeline_structure(self, mock_sim, mock_form, mock_logo, mock_shot):
        mock_shot.return_value = {
            "success": True,
            "screenshot_path": "/tmp/test.png"
        }
        mock_logo.return_value = {
            "logo_detected": "Microsoft",
            "logo_confidence": 0.92,
            "bbox": [10, 10, 100, 50],
            "all_matches": []
        }
        mock_form.return_value = {
            "has_login_form": True,
            "has_password_field": True,
            "form_fields": ["email", "password"],
            "num_forms": 1,
            "detection_method": "dom"
        }
        mock_sim.return_value = {
            "matched_brand": "Microsoft",
            "similarity_score": 0.88,
            "all_brand_scores": {}
        }

        result = analyze_url("http://micr0s0ft-login.xyz")

        assert result["logo_detected"] == "Microsoft"
        assert result["has_login_form"] is True
        assert result["visual_phishing_score"] > 0.7
        assert result["error"] is None

    @patch("vision.analyze.capture_screenshot")
    def test_screenshot_failure_handled(self, mock_shot):
        mock_shot.return_value = {"success": False, "error": "Timeout"}
        result = analyze_url("http://unreachable.com")
        assert result["error"] is not None
        assert result["visual_phishing_score"] == 0.0

    def test_dom_brand_mismatch_unlisted_brand(self):
        from vision.analyze import _detect_dom_brand_mismatch
        mismatch, brand = _detect_dom_brand_mismatch(
            "https://acrne-secure-login.com",
            "Sign in to Acme Corp"
        )
        assert mismatch is True
        assert brand is not None

        no_mismatch, _ = _detect_dom_brand_mismatch(
            "https://login.microsoftonline.com",
            "Sign in to your Microsoft account"
        )
        assert no_mismatch is False
