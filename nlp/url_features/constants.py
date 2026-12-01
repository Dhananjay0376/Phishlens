"""
PhishLens NLP — URL Feature constants.
Known brand domains, top legitimate domains, and suspicious TLDs used in feature extraction.
"""

KNOWN_BRANDS = [
    "microsoft", "google", "paypal", "apple", "amazon",
    "netflix", "facebook", "twitter", "linkedin", "chase",
    "bankofamerica", "wellsfargo", "instagram", "dropbox",
    "adobe", "zoom", "docusign", "outlook", "office365",
    "github", "stripe", "coinbase", "binance", "icloud",
    "yahoo", "steam", "discord", "spotify", "slack",
]

# Official registrable domains per brand (prevents false positives on legitimate portals
# and enables exact vs. lookalike comparison).
BRAND_DOMAINS: dict[str, set[str]] = {
    "microsoft": {
        "microsoft.com", "microsoftonline.com", "live.com", "office.com",
        "office365.com", "outlook.com", "azure.com", "windows.com", "bing.com",
    },
    "outlook": {"outlook.com", "live.com", "office.com", "microsoft.com"},
    "office365": {"office365.com", "office.com", "microsoftonline.com", "microsoft.com"},
    "google": {"google.com", "gmail.com", "youtube.com", "googleapis.com", "accounts.google.com"},
    "paypal": {"paypal.com", "paypal.me"},
    "apple": {"apple.com", "icloud.com", "itunes.com"},
    "icloud": {"icloud.com", "apple.com"},
    "amazon": {"amazon.com", "amazon.in", "amazon.co.uk", "aws.amazon.com"},
    "netflix": {"netflix.com"},
    "facebook": {"facebook.com", "fb.com", "messenger.com", "meta.com"},
    "twitter": {"twitter.com", "x.com"},
    "linkedin": {"linkedin.com"},
    "chase": {"chase.com", "jpmorganchase.com"},
    "bankofamerica": {"bankofamerica.com", "bofa.com"},
    "wellsfargo": {"wellsfargo.com"},
    "instagram": {"instagram.com"},
    "dropbox": {"dropbox.com"},
    "adobe": {"adobe.com"},
    "zoom": {"zoom.us", "zoom.com"},
    "docusign": {"docusign.com", "docusign.net"},
    "github": {"github.com", "githubusercontent.com"},
    "stripe": {"stripe.com"},
    "coinbase": {"coinbase.com"},
    "binance": {"binance.com"},
    "yahoo": {"yahoo.com", "ymail.com"},
    "steam": {"steampowered.com", "steamcommunity.com"},
    "discord": {"discord.com", "discordapp.com"},
    "spotify": {"spotify.com"},
    "slack": {"slack.com"},
}

# Broader set of high-profile global domains (banking, SaaS, cloud, e-commerce, gov)
# so lookalikes targeting unlisted brands are also caught.
TOP_DOMAINS: set[str] = {
    domain for domains in BRAND_DOMAINS.values() for domain in domains
} | {
    "gitlab.com", "bitbucket.org", "okta.com", "auth0.com", "cloudflare.com",
    "notion.so", "figma.com", "canva.com", "wordpress.com", "shopify.com",
    "godaddy.com", "namecheap.com", "proton.me", "protonmail.com",
    "twitch.tv", "roblox.com", "epicgames.com", "playstation.com", "xbox.com",
    "airbnb.com", "booking.com", "uber.com", "doordash.com",
    "walmart.com", "ebay.com", "fedex.com", "ups.com", "usps.com", "dhl.com",
    "citibank.com", "citi.com", "hsbc.com", "barclays.co.uk", "americanexpress.com",
    "hdfcbank.com", "icicibank.com", "sbi.co.in", "onlinesbi.sbi",
    "axisbank.com", "kotak.com", "paytm.com", "phonepe.com", "razorpay.com",
    "flipkart.com", "myntra.com", "zomato.com", "swiggy.com",
    "irctc.co.in", "uidai.gov.in", "incometax.gov.in",
}

# Common multi-part public suffixes for registrable-domain extraction
MULTI_PART_TLDS = {
    "co.uk", "org.uk", "ac.uk", "co.in", "gov.in", "ac.in", "org.in",
    "com.au", "net.au", "org.au", "co.jp", "co.nz", "com.br", "co.za",
}

# Auth/credential keywords commonly abused in phishing hostnames
AUTH_HOST_KEYWORDS = {
    "login", "signin", "verify", "account", "secure", "auth",
    "update", "confirm", "sso", "portal", "webmail", "billing", "support",
}

SUSPICIOUS_TLDS = {
    ".tk", ".ml", ".ga", ".cf", ".gq",    # Free Freenom TLDs
    ".xyz", ".top", ".club", ".work",      # Cheap/abused TLDs
    ".online", ".site", ".website", ".live",
    ".click", ".link", ".loan", ".win",
}

SPECIAL_CHARS = set("-@%_~=+[]{}|;:,.<>?#&")

MAX_SAFE_URL_LENGTH = 75
