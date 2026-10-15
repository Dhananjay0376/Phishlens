"""
PhishLens NLP — Unified Analysis Pipeline
Orchestrates email parsing, URL feature extraction, and text classification
to produce a combined NLP phishing risk score.
"""

import logging
from typing import Optional
from .email_parser.parser import parse_email_string, parse_eml_file
from .url_features.extractor import extract_url_features
from .classifier.model import (
    classifier,
    detect_urgency,
    detect_impersonation,
    detect_sender_domain_mismatch
)

logger = logging.getLogger(__name__)
