"""
Unit tests for backend.fusion.scorer module and API contract compliance.
"""

import pytest
from backend.fusion.scorer import fuse_scores


def test_fuse_scores_high_confidence_phishing():
    vision_res = {
        "logo_detected": "PayPal",
        "has_login_form": True,
        "form_fields": ["email", "password"],
        "similarity_score": 0.88,
        "visual_phishing_score": 0.85
    }
    nlp_res = {
        "urgency_score": 0.60,
        "impersonation_detected": "PayPal",
        "url_suspicion_score": 0.75,
        "nlp_phishing_score": 0.80,
        "sender_domain_mismatch": True
    }

    result = fuse_scores(vision_res, nlp_res)

    assert result["verdict"] == "PHISHING"
    assert result["final_score"] >= 0.70
    assert any("Cross-Modal Match" in s for s in result["triggered_signals"])
    assert any("Credential Harvesting" in s for s in result["triggered_signals"])


def test_fuse_scores_clean_safe():
    vision_res = {
        "logo_detected": None,
        "has_login_form": False,
        "form_fields": [],
        "similarity_score": 0.10,
        "visual_phishing_score": 0.05
    }
    nlp_res = {
        "urgency_score": 0.0,
        "impersonation_detected": None,
        "url_suspicion_score": 0.05,
        "nlp_phishing_score": 0.05
    }

    result = fuse_scores(vision_res, nlp_res)

    assert result["verdict"] == "SAFE"
    assert result["final_score"] < 0.40
    assert len(result["triggered_signals"]) == 0


def test_fuse_scores_suspicious_borderline():
    vision_res = {"visual_phishing_score": 0.50}
    nlp_res = {"nlp_phishing_score": 0.45}

    result = fuse_scores(vision_res, nlp_res)

    assert result["verdict"] == "SUSPICIOUS"
    assert 0.40 <= result["final_score"] < 0.70


def test_fuse_scores_single_modality():
    # Vision only
    vision_res = {"visual_phishing_score": 0.75}
    res_vis = fuse_scores(vision_res, {})
    assert res_vis["verdict"] == "PHISHING"
    assert res_vis["final_score"] == 0.75

    # NLP only
    nlp_res = {"nlp_phishing_score": 0.25}
    res_nlp = fuse_scores({}, nlp_res)
    assert res_nlp["verdict"] == "SAFE"
    assert res_nlp["final_score"] == 0.25


def test_fuse_scores_ignores_errored_vision():
    vision_err = {"visual_phishing_score": 0.0, "error": "Screenshot failed: Timeout"}
    nlp_res = {"nlp_phishing_score": 0.85, "url_suspicion_score": 0.85}
    result = fuse_scores(vision_err, nlp_res)
    assert result["verdict"] == "PHISHING"
    assert result["final_score"] == 0.85
