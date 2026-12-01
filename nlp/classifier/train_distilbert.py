"""
PhishLens NLP — DistilBERT Fine-Tuning Script
Fine-tunes distilbert-base-uncased on phishing + legitimate email corpus
and saves the model + tokenizer to nlp/models/distilbert_phishing/.
"""

import csv
import logging
from pathlib import Path

import torch
from torch.utils.data import Dataset, DataLoader
from transformers import DistilBertTokenizer, DistilBertForSequenceClassification
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score

from .dataset import generate_synthetic_dataset

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODEL_NAME = "distilbert-base-uncased"
OUTPUT_DIR = Path(__file__).parent.parent / "models" / "distilbert_phishing"
SAMPLE_CSV = Path(__file__).parent.parent.parent / "data" / "sample_emails.csv"


class EmailTextDataset(Dataset):
    def __init__(self, texts, labels, tokenizer, max_length=128):
        self.encodings = tokenizer(
            texts,
            truncation=True,
            padding=True,
            max_length=max_length,
            return_tensors="pt",
        )
        self.labels = torch.tensor(labels, dtype=torch.long)

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, idx):
        return {
            "input_ids": self.encodings["input_ids"][idx],
            "attention_mask": self.encodings["attention_mask"][idx],
            "labels": self.labels[idx],
        }


def _load_csv_samples():
    samples = []
    if not SAMPLE_CSV.exists():
        return samples
    with open(SAMPLE_CSV, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            text = (row.get("text") or "").strip()
            label_str = (row.get("label") or "").strip().lower()
            if text:
                label = 1 if label_str in {"phishing", "phish", "1"} else 0
                samples.append((text, label))
    return samples


def train_distilbert(num_samples: int = 360, epochs: int = 2, batch_size: int = 16, lr: float = 5e-5):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    logger.info(f"Training DistilBERT on device: {device}")

    data = generate_synthetic_dataset(num_samples=num_samples, seed=42) + _load_csv_samples()
    texts = [t for t, _ in data]
    labels = [y for _, y in data]

    X_train, X_val, y_train, y_val = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )

    tokenizer = DistilBertTokenizer.from_pretrained(MODEL_NAME)
    model = DistilBertForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=2)
    model.to(device)

    train_ds = EmailTextDataset(X_train, y_train, tokenizer)
    val_ds = EmailTextDataset(X_val, y_val, tokenizer)
    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=batch_size)

    optimizer = torch.optim.AdamW(model.parameters(), lr=lr)

    for epoch in range(epochs):
        model.train()
        total_loss = 0.0
        for batch in train_loader:
            optimizer.zero_grad()
            out = model(
                input_ids=batch["input_ids"].to(device),
                attention_mask=batch["attention_mask"].to(device),
                labels=batch["labels"].to(device),
            )
            out.loss.backward()
            optimizer.step()
            total_loss += out.loss.item()
        logger.info(f"Epoch {epoch + 1}/{epochs} - loss: {total_loss / max(len(train_loader), 1):.4f}")

    model.eval()
    preds, trues = [], []
    with torch.no_grad():
        for batch in val_loader:
            logits = model(
                input_ids=batch["input_ids"].to(device),
                attention_mask=batch["attention_mask"].to(device),
            ).logits
            preds.extend(torch.argmax(logits, dim=-1).cpu().tolist())
            trues.extend(batch["labels"].tolist())

    acc = accuracy_score(trues, preds)
    f1 = f1_score(trues, preds)
    logger.info(f"Validation Accuracy: {acc:.4f}, F1: {f1:.4f}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(str(OUTPUT_DIR))
    tokenizer.save_pretrained(str(OUTPUT_DIR))
    logger.info(f"Saved DistilBERT model to {OUTPUT_DIR}")
    return {"accuracy": acc, "f1_score": f1, "output_dir": str(OUTPUT_DIR)}


if __name__ == "__main__":
    train_distilbert()
