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


def generate_synthetic_dataset(num_samples: int = 200, seed: int = 42) -> List[Tuple[str, int]]:
    """
    Generate synthetic balanced dataset of phishing (1) and legitimate (0) emails.
    """
    random.seed(seed)
    brands = ["PayPal", "Microsoft", "Apple", "Google", "Amazon", "Netflix"]
    phish_tlds = [".tk", ".ml", ".xyz", ".top"]
    clean_tlds = [".com", ".org", ".net"]

    dataset: List[Tuple[str, int]] = []
    half = num_samples // 2

    # Phishing samples
    for _ in range(half):
        template, label = random.choice(PHISH_TEMPLATES)
        brand = random.choice(brands)
        spoofed_brand = apply_homoglyph_attack(brand) if random.random() < 0.5 else brand
        tld = random.choice(phish_tlds)
        url = f"http://{spoofed_brand.lower()}-security{tld}/login"
        text = template.format(brand=brand, url=url)
        dataset.append((text, label))

    # Benign samples
    for _ in range(half):
        template, label = random.choice(HAM_TEMPLATES)
        brand = random.choice(brands)
        tld = random.choice(clean_tlds)
        url = f"https://{brand.lower()}{tld}/portal"
        text = template.format(brand=brand, url=url)
        dataset.append((text, label))

    random.shuffle(dataset)
    return dataset


if __name__ == "__main__":
    data = generate_synthetic_dataset(10)
    print(f"Generated {len(data)} sample emails. Sample 1:\n{data[0][0]} -> Label: {data[0][1]}")


