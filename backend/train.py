import pandas as pd
import numpy as np
from pathlib import Path
import json
from datetime import datetime, timezone
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, StackingClassifier
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
import joblib
import warnings
from sklearn.exceptions import InconsistentVersionWarning

# T9: Narrow warning filter
warnings.filterwarnings('ignore', category=InconsistentVersionWarning)

def evaluate(name, model, X_tr, X_te, y_tr, y_te):
    """Evaluate a model and return metrics dict."""
    train_acc = accuracy_score(y_tr, model.predict(X_tr))
    y_pred = model.predict(X_te)
    y_prob = model.predict_proba(X_te)[:, 1]
    test_acc = accuracy_score(y_te, y_pred)
    prec = precision_score(y_te, y_pred)
    rec = recall_score(y_te, y_pred)
    f1 = f1_score(y_te, y_pred)
    auc = roc_auc_score(y_te, y_prob)
    margin = train_acc - test_acc
    status = "Balanced" if abs(margin) < 0.04 else ("Slight Overfit" if margin > 0 else "Underfit")
    print(f"  {name:<22} | Train: {train_acc:.4f} | Test: {test_acc:.4f} | Margin: {margin:+.4f} | "
          f"Prec: {prec:.4f} | Rec: {rec:.4f} | "
          f"F1: {f1:.4f} | AUC: {auc:.4f} | {status}")
    return {
        "train_accuracy": float(train_acc),
        "test_accuracy": float(test_acc),
        "precision": float(prec),
        "recall": float(rec),
        "f1": float(f1),
        "auc": float(auc),
        "status": status,
    }

def main():
    print("=" * 70)
    print("CardioAI — Regularized AI Training Pipeline")
    print("=" * 70)

    # T1: Resolve robust path relative to this script
    base_dir = Path(__file__).resolve().parent
    rel = Path("Dataset") / "Clinical" / "UCI + SATLOG + Hungerian + Switzerland +long beach).csv"
    dataset_path = base_dir.parent / rel if (base_dir.parent / rel).exists() else base_dir.parent.parent / rel

    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")

    df = pd.read_csv(dataset_path)

    feature_cols = [
        "age", "sex", "chest pain type", "resting bp s", "cholesterol",
        "fasting blood sugar", "resting ecg", "max heart rate",
        "exercise angina", "oldpeak", "ST slope"
    ]
    target_col = "target"

    # T7: Replace biologically impossible 0s with NaN then median-impute
    for col in ["cholesterol", "resting bp s"]:
        if col in df.columns:
            zero_count = (df[col] == 0).sum()
            if zero_count > 0:
                print(f"  [Info] Replacing {zero_count} zero values in '{col}' with median")
                median_val = df.loc[df[col] > 0, col].median()
                df[col] = df[col].replace(0, median_val)

    df = df.dropna()
    X = df[feature_cols]
    y = df[target_col]
    print(f"Dataset: {X.shape[0]} samples, {X.shape[1]} features")

    # T3: Stratify by target to maintain class proportions
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Scale features for models
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # ================================================================
    # REGULARIZED MODELS
    # ================================================================

    # Random Forest
    print("\n[1/4] Training Random Forest (regularized)...")
    rf_model = RandomForestClassifier(
        n_estimators=200, max_depth=8, min_samples_split=10,
        min_samples_leaf=5, max_features='sqrt', random_state=42
    )
    rf_model.fit(X_train_scaled, y_train)
    rf_metrics = evaluate("Random Forest", rf_model, X_train_scaled, X_test_scaled, y_train, y_test)

    # XGBoost — T5: remove deprecated use_label_encoder
    print("[2/4] Training XGBoost (regularized)...")
    xgb_model = XGBClassifier(
        n_estimators=200, max_depth=5, learning_rate=0.05,
        reg_alpha=0.1, reg_lambda=1.0, subsample=0.8,
        colsample_bytree=0.8, eval_metric='logloss',
        random_state=42
    )
    xgb_model.fit(X_train_scaled, y_train)
    xgb_metrics = evaluate("XGBoost", xgb_model, X_train_scaled, X_test_scaled, y_train, y_test)

    # LightGBM
    print("[3/4] Training LightGBM (regularized)...")
    lgbm_model = LGBMClassifier(
        n_estimators=200, max_depth=6, num_leaves=31,
        learning_rate=0.05, reg_alpha=0.1, reg_lambda=1.0,
        subsample=0.8, colsample_bytree=0.8,
        min_child_samples=10, random_state=42, verbose=-1
    )
    lgbm_model.fit(X_train_scaled, y_train)
    lgbm_metrics = evaluate("LightGBM", lgbm_model, X_train_scaled, X_test_scaled, y_train, y_test)

    # Stacking Ensemble
    print("[4/4] Training Stacking Ensemble (production model)...")
    stacking_model = StackingClassifier(
        estimators=[
            ('rf', RandomForestClassifier(
                n_estimators=200, max_depth=8, min_samples_split=10,
                min_samples_leaf=5, max_features='sqrt', random_state=42)),
            ('xgb', XGBClassifier(
                n_estimators=200, max_depth=5, learning_rate=0.05,
                reg_alpha=0.1, reg_lambda=1.0, subsample=0.8,
                colsample_bytree=0.8, eval_metric='logloss',
                random_state=42)),
            ('lgbm', LGBMClassifier(
                n_estimators=200, max_depth=6, num_leaves=31,
                learning_rate=0.05, reg_alpha=0.1, reg_lambda=1.0,
                subsample=0.8, colsample_bytree=0.8,
                min_child_samples=10, random_state=42, verbose=-1)),
        ],
        final_estimator=LogisticRegression(C=0.5),
        cv=5
    )
    stacking_model.fit(X_train_scaled, y_train)
    stacking_metrics = evaluate("Stacking Ensemble", stacking_model, X_train_scaled, X_test_scaled, y_train, y_test)

    # T4: Cross-validation with Pipeline to prevent data leakage during scaling
    print("\n5-Fold Cross-Validation (Leak-free Pipeline):")
    pipeline = make_pipeline(StandardScaler(), stacking_model)
    cv_scores = cross_val_score(pipeline, X_train, y_train, cv=5, scoring='accuracy')
    cv_mean = float(cv_scores.mean())
    cv_std = float(cv_scores.std())
    print(f"  Stacking Ensemble CV: {cv_mean:.4f} (+/- {cv_std:.4f})")

    # T2: Save all models using resolved paths
    models_dir = base_dir / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    print("\nSaving models to models/ directory...")
    joblib.dump(scaler, models_dir / "scaler.pkl")
    joblib.dump(rf_model, models_dir / "random_forest.pkl")
    joblib.dump(xgb_model, models_dir / "xgboost.pkl")
    joblib.dump(lgbm_model, models_dir / "lightgbm.pkl")
    joblib.dump(stacking_model, models_dir / "stacking_ensemble.pkl")

    # T6: Write metrics.json
    metrics = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "accuracy": f"{stacking_metrics['test_accuracy'] * 100:.2f}%",
        "precision": f"{stacking_metrics['precision'] * 100:.2f}%",
        "recall": f"{stacking_metrics['recall'] * 100:.2f}%",
        "f1": f"{stacking_metrics['f1'] * 100:.2f}%",
        "auc": f"{stacking_metrics['auc'] * 100:.2f}%",
        "cv_accuracy": f"{cv_mean * 100:.2f}% (+/- {cv_std * 100:.2f}%)",
        "dataset": "Clinical (UCI + SATLOG + Hungarian + Switzerland + Long Beach)",
        "models": {
            "random_forest": rf_metrics,
            "xgboost": xgb_metrics,
            "lightgbm": lgbm_metrics,
            "stacking": stacking_metrics,
        }
    }
    with open(models_dir / "metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)
    print("Saved model evaluation metrics to models/metrics.json")

    print("\n" + "=" * 70)
    print("All models trained and saved successfully!")
    print("Production model: Stacking Ensemble (stacking_ensemble.pkl)")
    print("=" * 70)

if __name__ == "__main__":
    main()
