"""
PhishLens NLP Module — Email & URL Threat Analysis

Exposes the unified analyze_email pipeline complying with the
PhishLens API contract.
"""

from .analyze import analyze_email, analyze_eml

__version__ = "0.2.0"
__all__ = ["analyze_email", "analyze_eml"]
