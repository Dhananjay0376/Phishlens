"""
PhishLens Fusion Engine — Explainability Rules
Translates quantitative Vision & NLP signals into human-readable threat indicators.
"""

from typing import List, Dict, Any


def extract_vision_signals(vision_result: Dict[str, Any]) -> List[str]:
    """Identify triggered risk signals from computer vision analysis."""
    signals = []
    logo = vision_result.get("logo_detected")
    has_form = vision_result.get("has_login_form", False)
    sim = vision_result.get("similarity_score", 0.0)
    vis_score = vision_result.get("visual_phishing_score", 0.0)

    if logo and has_form:
        signals.append(f"Visual Brand Impersonation: Page mimics {logo} with a credential login form")
    elif logo:
        signals.append(f"Detected corporate logo: {logo}")
    
    if has_form and "password" in [f.lower() for f in vision_result.get("form_fields", [])]:
        signals.append("Credential Harvesting Form: Password input field detected on target page")

    if sim > 0.70:
        signals.append(f"High Visual Similarity ({sim*100:.1f}%) to verified authentic login portal")

    if vision_result.get("dom_brand_mismatch"):
        claimed = vision_result.get("dom_claimed_brand") or "another brand"
        signals.append(f"DOM Brand Mismatch: Page title/content claims '{claimed}', which does not match the URL domain")

    if vis_score >= 0.70:
        signals.append("High overall visual threat confidence score")

    return signals


def extract_nlp_signals(nlp_result: Dict[str, Any]) -> List[str]:
    """Identify triggered risk signals from text and lexical URL analysis."""
    signals = []
    urgency = nlp_result.get("urgency_score", 0.0)
    impersonation = nlp_result.get("impersonation_detected")
    url_score = nlp_result.get("url_suspicion_score", 0.0)
    mismatch = nlp_result.get("sender_domain_mismatch", False)

    if impersonation:
        signals.append(f"NLP Impersonation: Email body claims affiliation with {impersonation}")

    if mismatch and impersonation:
        signals.append(f"Sender Domain Mismatch: Sender address does not belong to claimed brand ({impersonation})")

    if urgency >= 0.30:
        matched = nlp_result.get("matched_urgency_keywords", [])
        kw_str = f" ({', '.join(matched[:3])})" if matched else ""
        signals.append(f"Psychological Urgency / Coercion Tactics detected{kw_str}")

    if url_score >= 0.50:
        signals.append(f"High-Risk URL Structure: Lexical features indicate phishing ({url_score*100:.1f}%)")

    return signals
