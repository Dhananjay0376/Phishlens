# PhishLens — NLP Threat Analysis Module (Role 2)

> **Owner**: Srishti Upadhyay ([@Srishti-ui731](https://github.com/Srishti-ui731))  
> **Status**: Completed & Tested  
> **Interface**: `nlp/analyze.py` (`analyze_email`)

---

## 📌 Overview

The **NLP Module** inspects raw emails, text messages, and embedded hyperlinks to identify social engineering attacks, urgency manipulation, brand impersonation, and domain spoofing.

---

## 🏗️ Architecture & Sub-Modules

```
nlp/
├── __init__.py                # Root package exports (analyze_email, analyze_eml)
├── analyze.py                 # Core unified analysis pipeline
├── benchmark.py               # Profiling and latency benchmarks
├── email_parser/              # RFC 2822 & HTML email ingestion
│   ├── __init__.py
│   └── parser.py              # Header extraction, multipart body, link scraper
├── url_features/              # Lexical & syntactic URL analysis
│   ├── __init__.py
│   ├── constants.py           # Known brand lexicons, high-risk TLDs
│   └── extractor.py           # Levenshtein distance, WHOIS age, IP checks
├── classifier/                # Urgency & ML text classification
│   ├── __init__.py
│   ├── dataset.py             # Synthetic generator with homoglyph attacks
│   ├── evaluate.py            # Confusion matrix & metrics utility
│   ├── keywords.py            # High-signal urgency & impersonation lexicons
│   ├── model.py               # PhishingClassifier with DistilBERT & fallback
│   └── train_baseline.py      # TF-IDF + Logistic Regression trainer
└── tests/                     # Automated pytest test suite
    ├── fixtures/              # Real .eml test files (PayPal, MS365, AWS, etc.)
    ├── test_analyze.py        # API contract & integration tests
    ├── test_classifier.py     # Urgency, brand impersonation tests
    ├── test_email_parser.py   # MIME multipart & header parsing tests
    └── test_url_features.py   # Levenshtein distance & TLD checks
```

---

## ⚡ Core Heuristics & Weights

Final NLP threat probability is computed using calibrated weights:
$$Score = (0.40 \times TextProb) + (0.35 \times URLScore) + (0.15 \times UrgencyScore) + (0.10 \times DomainMismatch)$$

1. **Brand Impersonation**: Checks domain tokens against major brand names using string edit distance ratio.
2. **Urgency Density**: Flags patterns creating false urgency ("account suspended", "within 24 hours", "unauthorized access").
3. **Domain Mismatch**: Flags discrepancies where body claims to be a brand (e.g. *PayPal*) but sender domain belongs to an unrelated host.
4. **Suspicious TLDs**: Flags domains using free/abused TLDs (`.tk`, `.ml`, `.xyz`, etc.) or raw IP addresses.

---

## 🚀 Quickstart

### Running an Analysis
```python
from nlp.analyze import analyze_email

email_text = """Subject: URGENT: Verify your account immediately!
From: security@paypa1-update.tk

Your PayPal account has been locked. Verify now at http://paypa1-verify.tk/login"""

result = analyze_email(email_text)
print(result)
```

### Running Unit Tests
```bash
py -m pytest nlp/tests/ -v
```
