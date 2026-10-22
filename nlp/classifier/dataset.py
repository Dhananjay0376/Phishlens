"""
PhishLens NLP — Dataset Generator
Generates synthetic and augmented datasets for training and benchmarking
phishing text classification models.
"""

import random
from typing import List, Tuple

# Base templates for phishing emails
PHISH_TEMPLATES = [
    (
        "URGENT: Your {brand} account has been suspended due to suspicious activity. "
        "Verify your identity immediately within 24 hours at {url} to restore access.",
        1
    ),
    (
        "Security Alert: Unauthorized login attempt detected from an unrecognized IP address. "
        "Please confirm your credentials now: {url}. Failure to act will result in account lock.",
        1
    ),
    (
        "Invoice Payment Failed: Your subscription payment for {brand} could not be processed. "
        "Update your billing information immediately at {url} to avoid cancellation.",
        1
    ),
    (
        "Action Required: You have received an encrypted document from human resources. "
        "Sign in using your corporate credentials to review: {url}",
        1
    ),
    (
        "Dear Customer, you are eligible for a tax refund of $842.00. "
        "Submit your direct deposit information within 48 hours at {url}",
        1
    )
]

# Base templates for benign emails
HAM_TEMPLATES = [
    (
        "Hi team, please find the meeting minutes and action items from today's sync attached. "
        "Let me know if any updates are needed before Friday.",
        0
    ),
    (
        "Your weekly project digest is ready. Review the sprint burn-down chart and upcoming "
        "milestones on the team dashboard at {url}.",
        0
    ),
    (
        "Thank you for attending our engineering workshop! Here are the slides and code samples "
        "we covered during the session: {url}.",
        0
    ),
    (
        "Reminder: The office will be closed next Monday in observance of the upcoming holiday. "
        "Enjoy the long weekend!",
        0
    ),
    (
        "Your order #48921 has shipped via standard ground delivery. Tracking information is "
        "available at {url}.",
        0
    )
]

HOMOGLYPH_MAP = {
    'o': '0', 'l': '1', 'i': '1', 'e': '3', 'a': '@'
}


def apply_homoglyph_attack(word: str) -> str:
    """Simulate character substitution / homoglyph typosquatting."""
    chars = list(word)
    for i, c in enumerate(chars):
        if c.lower() in HOMOGLYPH_MAP and random.random() < 0.4:
            chars[i] = HOMOGLYPH_MAP[c.lower()]
    return "".join(chars)

