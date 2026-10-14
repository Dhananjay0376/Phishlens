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


def detect_urgency(text: str) -> dict:
    """
    Detect urgency/threat language patterns in email text using keyword matching.

    Args:
        text: Email body or subject text

    Returns:
        {
            "urgency_score": float,         # 0.0 to 1.0
            "matched_keywords": list[str]   # keywords found
        }
    """
    text_lower = text.lower()
    matched = [kw for kw in URGENCY_KEYWORDS if kw in text_lower]
    # Score: each keyword match adds weight, capped at 1.0
    score = min(len(matched) * 0.15, 1.0)
    return {
        "urgency_score": round(score, 4),
        "matched_keywords": matched
    }
def detect_impersonation(text: str, subject: str = "") -> dict:
    """
    Detect brand impersonation in email body and subject.
    Returns the most prominently mentioned brand.

    Returns:
        {
            "impersonation_detected": str | None,
            "all_mentioned_brands": list[str]
        }
    """
    combined = (text + " " + subject).lower()
    found: dict[str, int] = {}

    for brand, keywords in IMPERSONATION_KEYWORDS.items():
        count = sum(combined.count(kw) for kw in keywords)
        if count > 0:
            found[brand] = count

    if not found:
        return {"impersonation_detected": None, "all_mentioned_brands": []}

    top_brand = max(found, key=found.get)
    return {
        "impersonation_detected": top_brand,
        "all_mentioned_brands": list(found.keys())
    }


def detect_sender_domain_mismatch(impersonated_brand: Optional[str],
                                   sender_domain: str) -> bool:
    """
    Check if sender domain doesn't match the brand they claim to represent.
    E.g. email claims to be Microsoft but sends from paypa1.com.
    """
    if not impersonated_brand or not sender_domain:
        return False
    brand_lower = impersonated_brand.lower()
    return brand_lower not in sender_domain.lower()
class PhishingClassifier:
    """
    DistilBERT-based text classifier for phishing email detection.
    Falls back to rule-based scoring if model is not loaded.
    """

    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.is_loaded = False
        self._model_path = MODEL_DIR / "distilbert_phishing"

    def load_model(self) -> bool:
        """
        Load fine-tuned DistilBERT model from disk.
        Returns True if successful, False if model files not found.
        """
        if not self._model_path.exists():
            logger.warning(
                f"Model not found at {self._model_path}. "
                "Using rule-based fallback. Run nlp/notebooks/train_classifier.ipynb to train."
            )
            return False
        try:
            from transformers import DistilBertTokenizer, DistilBertForSequenceClassification
            import torch
            self.tokenizer = DistilBertTokenizer.from_pretrained(str(self._model_path))
            self.model = DistilBertForSequenceClassification.from_pretrained(str(self._model_path))
            self.model.eval()
            self.is_loaded = True
            logger.info("PhishingClassifier model loaded successfully.")
            return True
        except Exception as e:
            logger.error(f"Failed to load model: {e}")
            return False

    def _preprocess(self, text: str) -> str:
        """Normalize text before feeding to model."""
        text = re.sub(r'\s+', ' ', text).strip()
        text = text[:512]  # DistilBERT max token limit
        return text
    def predict(self, text: str) -> float:
        """
        Predict phishing probability for a text.
        Uses DistilBERT if loaded, otherwise falls back to rule-based score.

        Returns:
            float: Phishing probability 0.0 to 1.0
        """
        text = self._preprocess(text)
        if self.is_loaded:
            return self._bert_predict(text)
        return self._fallback_predict(text)

    def _bert_predict(self, text: str) -> float:
        """Run text through fine-tuned DistilBERT and return phishing probability."""
        import torch
        inputs = self.tokenizer(
            text, return_tensors="pt",
            truncation=True, padding=True, max_length=512
        )
        with torch.no_grad():
            logits = self.model(**inputs).logits
        probs = torch.softmax(logits, dim=-1)
        # Assumes label 1 = phishing
        return round(float(probs[0][1]), 4)

    def _fallback_predict(self, text: str) -> float:
        """
        Rule-based fallback when model is not loaded.
        Uses urgency keyword density as phishing probability.
        """
        urgency = detect_urgency(text)
        return urgency["urgency_score"]


# Singleton instance
classifier = PhishingClassifier()
