"""
PhishLens NLP — Phishing Classifier
Combines rule-based urgency/impersonation detection with
a DistilBERT-based text classifier for phishing email detection.
"""

import re
import os
import logging
from pathlib import Path
from typing import Optional
from .keywords import URGENCY_KEYWORDS, IMPERSONATION_KEYWORDS

logger = logging.getLogger(__name__)

MODEL_DIR = Path(__file__).parent.parent / "models"
