"""PhishLens NLP — Classifier package."""
from .model import (
    PhishingClassifier,
    classifier,
    detect_urgency,
    detect_impersonation,
    detect_sender_domain_mismatch
)

__all__ = [
    "PhishingClassifier", "classifier",
    "detect_urgency", "detect_impersonation", "detect_sender_domain_mismatch"
]

