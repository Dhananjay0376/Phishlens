"""
PhishLens NLP — Phishing Keywords
Urgency and threat keywords commonly used in phishing emails.
"""

URGENCY_KEYWORDS = [
    "verify immediately", "verify now", "confirm now", "act now",
    "urgent", "immediately", "account suspended", "account locked",
    "click here", "click now", "limited time", "expires soon",
    "24 hours", "48 hours", "within 24", "action required",
    "your account has been", "unusual activity", "suspicious login",
    "security alert", "login attempt", "password expired",
    "update your information", "verify your identity",
    "your payment", "billing issue", "failed payment",
    "unauthorized access", "confirm your details",
]

IMPERSONATION_KEYWORDS = {
    "Microsoft":  ["microsoft", "office 365", "outlook", "azure", "teams"],
    "Google":     ["google", "gmail", "google drive", "google account"],
    "PayPal":     ["paypal", "pay pal"],
    "Apple":      ["apple", "apple id", "icloud", "itunes"],
    "Amazon":     ["amazon", "aws", "prime"],
    "Netflix":    ["netflix"],
    "Chase":      ["chase", "jpmorgan"],
    "Facebook":   ["facebook", "meta"],
    "LinkedIn":   ["linkedin"],
    "IRS":        ["irs", "internal revenue", "tax refund"],
}
