"""
PhishLens NLP — Model Evaluator
Computes confusion matrix, precision, recall, and false positive rates
for email classification pipelines.
"""

from typing import List, Tuple, Dict
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support


def evaluate_predictions(y_true: List[int], y_pred: List[int]) -> Dict[str, float]:
    """
    Compute key metrics for phishing detection.
    Minimizing False Positives (flagging benign emails as phishing) is crucial.
    """
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()

    precision, recall, f1, _ = precision_recall_fscore_support(
        y_true, y_pred, average="binary"
    )

    fpr = fp / (fp + tn) if (fp + tn) > 0 else 0.0

    return {
        "true_positives": int(tp),
        "true_negatives": int(tn),
        "false_positives": int(fp),
        "false_negatives": int(fn),
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1_score": round(float(f1), 4),
        "false_positive_rate": round(float(fpr), 4),
    }


def format_confusion_matrix(metrics: Dict[str, float]) -> str:
    """Format evaluation metrics as an ASCII table."""
    return (
        f"+------------------------+------------+\n"
        f"| Metric                 | Value      |\n"
        f"+------------------------+------------+\n"
        f"| True Positives (TP)    | {metrics['true_positives']:<10} |\n"
        f"| True Negatives (TN)    | {metrics['true_negatives']:<10} |\n"
        f"| False Positives (FP)   | {metrics['false_positives']:<10} |\n"
        f"| False Negatives (FN)   | {metrics['false_negatives']:<10} |\n"
        f"| Precision              | {metrics['precision']:<10.4f} |\n"
        f"| Recall (Sensitivity)   | {metrics['recall']:<10.4f} |\n"
        f"| F1-Score               | {metrics['f1_score']:<10.4f} |\n"
        f"| False Positive Rate    | {metrics['false_positive_rate']:<10.4f} |\n"
        f"+------------------------+------------+"
    )
