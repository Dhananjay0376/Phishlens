"""
PhishLens NLP — Baseline Model Training Script
Trains a TF-IDF + LogisticRegression / Naive Bayes classifier on phishing corpus.
Serves as an explainable baseline before transformer fine-tuning.
"""

import os
import pickle
import logging
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score, f1_score
from .dataset import generate_synthetic_dataset

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ARTIFACTS_DIR = Path(__file__).parent.parent / "models"


def train_baseline_model(num_samples: int = 500, save_artifact: bool = True):
    """
    Train TF-IDF + Logistic Regression baseline on synthetic dataset.
    """
    logger.info(f"Generating training dataset with {num_samples} samples...")
    raw_data = generate_synthetic_dataset(num_samples=num_samples, seed=42)

    texts = [item[0] for item in raw_data]
    labels = [item[1] for item in raw_data]

    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.25, random_state=42, stratify=labels
    )

    logger.info("Extracting TF-IDF n-gram features (1-2 words)...")
    vectorizer = TfidfVectorizer(max_features=2500, ngram_range=(1, 2), stop_words="english")
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    logger.info("Training Logistic Regression classifier...")
    clf = LogisticRegression(C=1.0, max_iter=200, random_state=42)
    clf.fit(X_train_vec, y_train)

    y_pred = clf.predict(X_test_vec)
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)

    logger.info(f"Model Training Complete! Accuracy: {acc:.4f}, F1-Score: {f1:.4f}")
    logger.info("\n" + classification_report(y_test, y_pred, target_names=["HAM", "PHISH"]))

    if save_artifact:
        ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
        model_path = ARTIFACTS_DIR / "baseline_model.pkl"
        with open(model_path, "wb") as f:
            pickle.dump({"vectorizer": vectorizer, "classifier": clf}, f)
        logger.info(f"Saved baseline model pipeline to {model_path}")

    return {"accuracy": acc, "f1_score": f1, "classifier": clf, "vectorizer": vectorizer}


if __name__ == "__main__":
    train_baseline_model()
