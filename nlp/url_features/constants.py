"""
PhishLens NLP — URL Feature constants.
Known brand domains and suspicious TLDs used in feature extraction.
"""

KNOWN_BRANDS = [
    "microsoft", "google", "paypal", "apple", "amazon",
    "netflix", "facebook", "twitter", "linkedin", "chase",
    "bankofamerica", "wellsfargo", "instagram", "dropbox",
    "adobe", "zoom", "docusign", "outlook", "office365",
]

SUSPICIOUS_TLDS = {
    ".tk", ".ml", ".ga", ".cf", ".gq",    # Free Freenom TLDs
    ".xyz", ".top", ".club", ".work",      # Cheap/abused TLDs
    ".online", ".site", ".website", ".live",
    ".click", ".link", ".loan", ".win",
}

SPECIAL_CHARS = set("-@%_~=+[]{}|;:,.<>?#&")

MAX_SAFE_URL_LENGTH = 75
