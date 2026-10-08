"""
PhishLens NLP — URL Feature Extractor
Extracts phishing-indicative features from a URL string.
"""

import re
from urllib.parse import urlparse
from .constants import KNOWN_BRANDS, SUSPICIOUS_TLDS, SPECIAL_CHARS, MAX_SAFE_URL_LENGTH
