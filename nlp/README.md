# NLP Module — PhishLens

Handles email/message text analysis: parsing, URL feature extraction, and phishing classification using DistilBERT.

## Setup
```bash
pip install -r requirements.txt
```

## Usage
```bash
python analyze.py --text "Your account has been suspended" --url "http://paypa1-verify.com"
```

## Module Structure
- `email_parser/` — Raw email parsing (subject, body, links)
- `url_features/` — URL-level feature extraction
- `classifier/` — DistilBERT phishing classifier
- `models/` — Saved fine-tuned model weights
- `tests/` — Unit tests
