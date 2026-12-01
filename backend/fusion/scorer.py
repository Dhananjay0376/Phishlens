"""
PhishLens Fusion Engine — Scorer
Combines Vision Module and NLP Module scores into a unified final verdict
complying with the PhishLens API Contract.
"""

from typing import Dict, Any, List
from .rules import extract_vision_signals, extract_nlp_signals


def fuse_scores(vision_result: Dict[str, Any], nlp_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Combines vision and NLP scores into a final verdict.
    Conforms to the stable API Contract.

    Thresholds:
      - final_score >= 0.70  -> "PHISHING"
      - 0.40 <= final_score < 0.70 -> "SUSPICIOUS"
      - final_score < 0.40   -> "SAFE"

    Returns:
        {
            "final_score": float,              # 0.0 to 1.0
            "verdict": str,                    # "SAFE" | "SUSPICIOUS" | "PHISHING"
            "triggered_signals": list[str]     # Explainability bullet points
        }
    """
    has_vision = bool(
        vision_result
        and "visual_phishing_score" in vision_result
        and not vision_result.get("error")
    )
    has_nlp = bool(nlp_result and "nlp_phishing_score" in nlp_result)

    vis_score = float(vision_result.get("visual_phishing_score", 0.0)) if has_vision else 0.0
    nlp_score = float(nlp_result.get("nlp_phishing_score", 0.0)) if has_nlp else 0.0

    # Base score calculation
    if has_vision and has_nlp:
        # Balanced multimodal fusion
        base_score = (0.50 * vis_score) + (0.50 * nlp_score)

        # Cross-modal correlation boost:
        # If both Vision and NLP independently detect the SAME brand being impersonated,
        # confidence skyrockets!
        vis_brand = vision_result.get("logo_detected")
        nlp_brand = nlp_result.get("impersonation_detected")
        if vis_brand and nlp_brand and vis_brand.lower() == nlp_brand.lower():
            base_score = min(base_score + 0.15, 1.0)
    elif has_vision:
        base_score = vis_score
    elif has_nlp:
        base_score = nlp_score
    else:
        base_score = 0.0

    final_score = round(min(max(base_score, 0.0), 1.0), 4)

    # Threshold verdict evaluation
    if final_score >= 0.70:
        verdict = "PHISHING"
    elif final_score >= 0.40:
        verdict = "SUSPICIOUS"
    else:
        verdict = "SAFE"

    # Assemble explainability signals
    signals: List[str] = []
    if has_vision:
        signals.extend(extract_vision_signals(vision_result))
    if has_nlp:
        signals.extend(extract_nlp_signals(nlp_result))

    # Cross-modal correlation signal
    if has_vision and has_nlp:
        vis_brand = vision_result.get("logo_detected")
        nlp_brand = nlp_result.get("impersonation_detected")
        if vis_brand and nlp_brand and vis_brand.lower() == nlp_brand.lower():
            signals.insert(0, f"Critical Cross-Modal Match: Vision & NLP independently identified {vis_brand} impersonation!")

    return {
        "final_score": final_score,
        "verdict": verdict,
        "triggered_signals": signals
    }
