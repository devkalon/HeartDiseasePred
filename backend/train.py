import json
import os
import warnings

os.environ.setdefault("LOKY_MAX_CPU_COUNT", "1")
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from lightgbm import LGBMClassifier
from sklearn.ensemble import RandomForestClassifier, StackingClassifier
from sklearn.exceptions import InconsistentVersionWarning
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier

warnings.filterwarnings("ignore", category=InconsistentVersionWarning)

MODEL_VERSION = "3.0.0-uci13"

FEATURE_COLS = [
    "age",
    "sex",
    "cp",
    "trestbps",
    "chol",
    "fbs",
    "restecg",
    "thalach",
    "exang",
    "oldpeak",
    "slope",
    "ca",
    "thal",
]


def evaluate(name: str, model, X_tr: np.ndarray, X_te: np.ndarray, y_tr: pd.Series, y_te: pd.Series) -> dict:
    """Evaluate a classifier on train and held-out test sets without fabrication."""
    train_acc = accuracy_score(y_tr, model.predict(X_tr))
    y_pred = model.predict(X_te)
    y_prob = model.predict_proba(X_te)[:, 1]

    test_acc = accuracy_score(y_te, y_pred)
    prec = precision_score(y_te, y_pred, zero_division=0)
    rec = recall_score(y_te, y_pred, zero_division=0)
    f1 = f1_score(y_te, y_pred, zero_division=0)
    auc = roc_auc_score(y_te, y_prob)
    brier = brier_score_loss(y_te, y_prob)

    cm = confusion_matrix(y_te, y_pred, labels=[0, 1])
    tn, fp, fn, tp = [int(v) for v in cm.ravel()]
    sensitivity = tp / (tp + fn) if (tp + fn) > 0 else 0.0
    specificity = tn / (tn + fp) if (tn + fp) > 0 else 0.0

    margin = train_acc - test_acc
    status = "Balanced" if abs(margin) < 0.05 else ("Overfit Risk" if margin > 0 else "Underfit")

    print(
        f"  {name:<20} | Train: {train_acc:.4f} | Test: {test_acc:.4f} | "
        f"Sens: {sensitivity:.4f} | Spec: {specificity:.4f} | F1: {f1:.4f} | "
        f"AUC: {auc:.4f} | Brier: {brier:.4f} | {status}"
    )

    return {
        "train_accuracy": float(train_acc),
        "test_accuracy": float(test_acc),
        "precision": float(prec),
        "recall": float(rec),
        "sensitivity": float(sensitivity),
        "specificity": float(specificity),
        "f1": float(f1),
        "auc": float(auc),
        "brier_score": float(brier),
        "confusion_matrix": {"tn": tn, "fp": fp, "fn": fn, "tp": tp},
        "status": status,
    }


def main():
    print("=" * 76)
    print(f"CardioAI — Leak-Free 13-Feature Clinical Training Pipeline ({MODEL_VERSION})")
    print("=" * 76)

    base_dir = Path(__file__).resolve().parent
    rel = Path("Dataset") / "Clinical" / "Kaggle Heart Disease.csv"
    dataset_path = base_dir.parent / rel if (base_dir.parent / rel).exists() else base_dir.parent.parent / rel

    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")

    df_raw = pd.read_csv(dataset_path)
    raw_rows = len(df_raw)

    # Deduplicate before splitting so identical records never leak into test set
    df = df_raw.drop_duplicates().copy()
    dedup_rows = len(df)
    print(f"Dataset: {raw_rows} raw rows -> {dedup_rows} unique rows (13 UCI features)")

    # Align cp (0..3 -> 1..4) and slope (0..2 -> 1..3) with application clinical encoding
    df["cp"] = df["cp"] + 1
    df["slope"] = df["slope"] + 1

    # Mark missing/invalid sentinel codes as NaN (imputed ONLY on training split)
    df.loc[df["trestbps"] <= 0, "trestbps"] = np.nan
    df.loc[df["chol"] <= 0, "chol"] = np.nan
    df.loc[~df["ca"].isin([0, 1, 2, 3]), "ca"] = np.nan
    df.loc[~df["thal"].isin([1, 2, 3]), "thal"] = np.nan

    X = df[FEATURE_COLS]
    # Note: In Kaggle Heart Disease.csv, target==0 indicates disease and target==1 indicates healthy.
    # Normalize so y=1 always represents presence of coronary artery disease.
    y = (df["target"].astype(int) == 0).astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Fit imputer and scaler strictly on training split to prevent data leakage
    imputer = SimpleImputer(strategy="median")
    X_train_imp = imputer.fit_transform(X_train)
    X_test_imp = imputer.transform(X_test)

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train_imp)
    X_test_scaled = scaler.transform(X_test_imp)

    print("\nTraining & Evaluating 5 Models on Held-Out Split:")
    lr_model = LogisticRegression(C=1.0, max_iter=1000, random_state=42)
    lr_model.fit(X_train_scaled, y_train)
    lr_metrics = evaluate("Logistic Regression", lr_model, X_train_scaled, X_test_scaled, y_train, y_test)

    rf_model = RandomForestClassifier(
        n_estimators=200, max_depth=6, min_samples_split=8,
        min_samples_leaf=4, max_features="sqrt", random_state=42
    )
    rf_model.fit(X_train_scaled, y_train)
    rf_metrics = evaluate("Random Forest", rf_model, X_train_scaled, X_test_scaled, y_train, y_test)

    xgb_model = XGBClassifier(
        n_estimators=150, max_depth=4, learning_rate=0.05,
        reg_alpha=0.2, reg_lambda=1.5, subsample=0.8,
        colsample_bytree=0.8, eval_metric="logloss", random_state=42
    )
    xgb_model.fit(X_train_scaled, y_train)
    xgb_metrics = evaluate("XGBoost", xgb_model, X_train_scaled, X_test_scaled, y_train, y_test)

    lgbm_model = LGBMClassifier(
        n_estimators=150, max_depth=4, num_leaves=15,
        learning_rate=0.05, reg_alpha=0.2, reg_lambda=1.5,
        subsample=0.8, colsample_bytree=0.8,
        min_child_samples=10, random_state=42, verbose=-1
    )
    lgbm_model.fit(X_train_scaled, y_train)
    lgbm_metrics = evaluate("LightGBM", lgbm_model, X_train_scaled, X_test_scaled, y_train, y_test)

    stacking_model = StackingClassifier(
        estimators=[
            ("lr", LogisticRegression(C=1.0, max_iter=1000, random_state=42)),
            ("rf", RandomForestClassifier(
                n_estimators=200, max_depth=6, min_samples_split=8,
                min_samples_leaf=4, max_features="sqrt", random_state=42)),
            ("xgb", XGBClassifier(
                n_estimators=150, max_depth=4, learning_rate=0.05,
                reg_alpha=0.2, reg_lambda=1.5, subsample=0.8,
                colsample_bytree=0.8, eval_metric="logloss", random_state=42)),
            ("lgbm", LGBMClassifier(
                n_estimators=150, max_depth=4, num_leaves=15,
                learning_rate=0.05, reg_alpha=0.2, reg_lambda=1.5,
                subsample=0.8, colsample_bytree=0.8,
                min_child_samples=10, random_state=42, verbose=-1)),
        ],
        final_estimator=LogisticRegression(C=0.5, max_iter=1000),
        cv=5,
    )
    stacking_model.fit(X_train_scaled, y_train)
    stacking_metrics = evaluate("Stacking Ensemble", stacking_model, X_train_scaled, X_test_scaled, y_train, y_test)

    # Leak-free stratified 5-fold CV on training split
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    pipeline = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), stacking_model)
    cv_scores = cross_val_score(pipeline, X_train, y_train, cv=cv, scoring="accuracy")
    cv_mean = float(cv_scores.mean())
    cv_std = float(cv_scores.std())
    print(f"\n5-Fold Stratified CV (Leak-free Pipeline): {cv_mean:.4f} (+/- {cv_std:.4f})")

    models_dir = base_dir / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    joblib.dump(imputer, models_dir / "imputer.pkl")
    joblib.dump(scaler, models_dir / "scaler.pkl")
    joblib.dump(lr_model, models_dir / "logistic_regression.pkl")
    joblib.dump(rf_model, models_dir / "random_forest.pkl")
    joblib.dump(xgb_model, models_dir / "xgboost.pkl")
    joblib.dump(lgbm_model, models_dir / "lightgbm.pkl")
    joblib.dump(stacking_model, models_dir / "stacking_ensemble.pkl")

    metrics_payload = {
        "model_version": MODEL_VERSION,
        "dataset": "UCI Cleveland (Deduplicated 13-Feature Cohort)",
        "dataset_rows_raw": raw_rows,
        "dataset_rows_dedup": dedup_rows,
        "feature_count": len(FEATURE_COLS),
        "feature_names": FEATURE_COLS,
        "production_model": "Stacking Ensemble",
        "accuracy": f"{stacking_metrics['test_accuracy'] * 100:.2f}%",
        "auc": f"{stacking_metrics['auc']:.4f}",
        "precision": f"{stacking_metrics['precision'] * 100:.2f}%",
        "recall": f"{stacking_metrics['recall'] * 100:.2f}%",
        "sensitivity": f"{stacking_metrics['sensitivity'] * 100:.2f}%",
        "specificity": f"{stacking_metrics['specificity'] * 100:.2f}%",
        "f1": f"{stacking_metrics['f1'] * 100:.2f}%",
        "brier_score": f"{stacking_metrics['brier_score']:.4f}",
        "cv_accuracy": f"{cv_mean * 100:.2f}% (+/- {cv_std * 100:.2f}%)",
        "models": {
            "logistic_regression": lr_metrics,
            "random_forest": rf_metrics,
            "xgboost": xgb_metrics,
            "lightgbm": lgbm_metrics,
            "stacking": stacking_metrics,
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    with open(models_dir / "metrics.json", "w") as f:
        json.dump(metrics_payload, f, indent=2)

    print(f"Saved 13-feature artifacts + metrics.json to {models_dir}")


if __name__ == "__main__":
    main()
