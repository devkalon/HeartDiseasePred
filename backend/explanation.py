"""Exact single-reference Shapley values for the positive-class probability."""
from math import comb
import numpy as np

FEATURES = (
    "Age",
    "Sex",
    "Chest pain type",
    "Resting blood pressure",
    "Cholesterol",
    "Fasting blood sugar",
    "Resting ECG",
    "Maximum heart rate",
    "Exercise angina",
    "ST depression",
    "ST slope",
    "Major vessels (ca)",
    "Thalassemia (thal)",
)


def explain(model, scaled, positive, probability):
    # StandardScaler maps the training means to zero. This synthetic reference
    # is a model input, not an actual patient or an average predicted risk.
    n = len(FEATURES)
    bits = 1 << np.arange(n)
    masks = (np.arange(1 << n)[:, None] & bits) != 0
    scores = model.predict_proba(np.where(masks, scaled, 0.0))[:, positive].astype(float)
    if not np.isfinite(scores).all() or not np.isclose(scores[-1], probability, atol=1e-6):
        raise ValueError("Inconsistent model probabilities")
    sizes = masks.sum(axis=1)
    weights = np.array([1 / (n * comb(n - 1, k)) for k in range(n)])
    contributions = {}
    for i, feature in enumerate(FEATURES):
        without = np.flatnonzero(~masks[:, i])
        delta = scores[without + bits[i]] - scores[without]
        contributions[feature] = float(delta @ weights[sizes[without]])
    return {"baseline": float(scores[0]), "contributions": contributions}
