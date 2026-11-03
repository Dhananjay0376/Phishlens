"""
PhishLens Fusion Engine — Explainability Rules
Translates quantitative Vision & NLP signals into human-readable threat indicators.
"""

from typing import List, Dict, Any


def extract_vision_signals(vision_result: Dict[str, Any]) -> List[str]:
    """Identify triggered risk signals dynamically from computer vision telemetry."""
    signals = []
    logo = vision_result.get("logo_detected")
    logo_conf = float(vision_result.get("logo_confidence", 0.0) or 0.0)
    has_form = vision_result.get("has_login_form", False)
    fields = vision_result.get("form_fields") or []
    sim = float(vision_result.get("similarity_score", 0.0) or 0.0)
    matched_brand = vision_result.get("matched_brand")
    vis_score = float(vision_result.get("visual_phishing_score", 0.0) or 0.0)

    if logo and has_form:
        signals.append(
            f"Visual Brand Impersonation: Detected {logo} logo ({logo_conf*100:.0f}% match) paired with a login form"
        )
    elif logo:
        signals.append(f"Detected corporate logo: {logo} ({logo_conf*100:.0f}% confidence)")

    if has_form:
        field_str = ", ".join(fields[:4]) if fields else "credential inputs"
        signals.append(f"Credential Harvesting Form: Detected form fields ({field_str})")

    if sim >= 0.45 and matched_brand:
        level = "High" if sim >= 0.70 else "Moderate"
        signals.append(f"{level} Visual Similarity ({sim*100:.1f}%) to {matched_brand} reference portal")
    elif sim > 0.70:
        signals.append(f"High Visual Similarity ({sim*100:.1f}%) to verified authentic login portal")

    if vision_result.get("dom_brand_mismatch"):
        claimed = vision_result.get("dom_claimed_brand") or "another brand"
        signals.append(f"DOM Brand Mismatch: Page title/content claims '{claimed}', which does not match the URL domain")

    if vis_score >= 0.70 and not signals:
        signals.append(f"Elevated overall visual threat score ({vis_score*100:.0f}%)")

    return signals


def extract_nlp_signals(nlp_result: Dict[str, Any]) -> List[str]:
    """Identify triggered risk signals dynamically from text and lexical URL telemetry."""
    signals = []
    urgency = float(nlp_result.get("urgency_score", 0.0) or 0.0)
    impersonation = nlp_result.get("impersonation_detected")
    url_score = float(nlp_result.get("url_suspicion_score", 0.0) or 0.0)
    mismatch = nlp_result.get("sender_domain_mismatch", False)
    sender_domain = nlp_result.get("sender_domain") or ""
    text_prob = nlp_result.get("text_classifier_prob")
    uf = nlp_result.get("url_features") or {}

    if impersonation:
        signals.append(f"Brand Impersonation: Content or domain references {impersonation}")

    if mismatch and impersonation:
        sender_info = f"'{sender_domain}'" if sender_domain else "sender/target domain"
        signals.append(f"Domain Mismatch: {sender_info} does not belong to {impersonation}")

    if urgency >= 0.20:
        matched = nlp_result.get("matched_urgency_keywords", [])
        kw_str = f" ({', '.join(matched[:4])})" if matched else ""
        signals.append(f"Urgency / Coercion Tactics ({urgency*100:.0f}%):{kw_str}")

    if text_prob is not None and text_prob >= 0.55:
        signals.append(f"NLP Classifier: {text_prob*100:.1f}% phishing probability from message semantics")

    # Granular URL lexical signals
    url_signals_added = False
    domain = uf.get("domain") or ""
    if uf.get("is_typosquatting") and uf.get("closest_brand"):
        sim_pct = float(uf.get("brand_similarity_score", 0.0)) * 100
        signals.append(f"Typosquatted Domain: '{domain}' mimics '{uf['closest_brand']}' ({sim_pct:.0f}% similarity)")
        url_signals_added = True
    if uf.get("is_ip_url"):
        signals.append(f"Raw IP Host: URL uses IP address '{domain}' instead of a domain name")
        url_signals_added = True
    if uf.get("is_suspicious_tld"):
        signals.append(f"High-Risk TLD: '{domain}' uses a commonly abused top-level domain")
        url_signals_added = True
    age = uf.get("domain_age_days")
    if isinstance(age, int) and 0 <= age < 30:
        signals.append(f"Newly Registered Domain: '{domain}' is only {age} days old")
        url_signals_added = True
    if (uf.get("subdomain_depth") or 0) >= 3:
        signals.append(f"Excessive Subdomains: {uf['subdomain_depth']} levels in '{domain}'")
        url_signals_added = True
    if (uf.get("special_char_count") or 0) >= 4:
        signals.append(f"Obfuscated URL: {uf['special_char_count']} special characters detected")
        url_signals_added = True
    if uf.get("is_url_too_long"):
        signals.append("Abnormally Long URL: Exceeds standard length threshold")
        url_signals_added = True

    if url_score >= 0.50 and not url_signals_added:
        signals.append(f"High-Risk URL Structure: Lexical features indicate phishing ({url_score*100:.1f}%)")

    return signals
