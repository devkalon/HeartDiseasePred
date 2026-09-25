"""
CardioAI — ECG Dataset Training Pipeline
Trains regularized ML models on all 4 ECG datasets with overfitting/underfitting mitigation.
"""
import pandas as pd
import numpy as np
import os
import ast
import glob
import warnings
import joblib
from scipy.stats import kurtosis, skew
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, StackingClassifier
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
warnings.filterwarnings('ignore')

BASE = os.path.dirname(os.path.abspath(__file__))
DATASET_ROOT = os.path.join(BASE, "..", "Dataset", "ECG Dataset")
MODEL_DIR = os.path.join(BASE, "models", "ecg")
os.makedirs(MODEL_DIR, exist_ok=True)

def extract_signal_features(signal):
    """Extract statistical features from a multi-lead ECG signal."""
    features = []
    if signal.ndim == 1:
        signal = signal.reshape(-1, 1)
    for lead_idx in range(signal.shape[1]):
        lead = signal[:, lead_idx]
        features.extend([
            np.mean(lead), np.std(lead), np.min(lead), np.max(lead),
            np.median(lead), kurtosis(lead), skew(lead),
            np.percentile(lead, 25), np.percentile(lead, 75),
            np.max(lead) - np.min(lead),  # range
        ])
    return features

def evaluate_model(name, model, X_tr, X_te, y_tr, y_te, avg='weighted'):
    """Evaluate and print model metrics."""
    train_acc = accuracy_score(y_tr, model.predict(X_tr))
    y_pred = model.predict(X_te)
    test_acc = accuracy_score(y_te, y_pred)
    margin = train_acc - test_acc
    status = "Balanced" if abs(margin) < 0.04 else ("Slight Overfit" if margin > 0 else "Underfit")
    prec = precision_score(y_te, y_pred, average=avg, zero_division=0)
    rec = recall_score(y_te, y_pred, average=avg, zero_division=0)
    f1 = f1_score(y_te, y_pred, average=avg, zero_division=0)
    print(f"  {name:<22} | Train: {train_acc:.4f} | Test: {test_acc:.4f} | "
          f"Margin: {margin:+.4f} | Prec: {prec:.4f} | Rec: {rec:.4f} | F1: {f1:.4f} | {status}")
    return test_acc

def build_regularized_models(n_classes=2):
    """Build regularized model dict with strong mitigation for overfitting."""
    models = {
        "Random Forest": RandomForestClassifier(
            n_estimators=100, max_depth=5, min_samples_split=20,
            min_samples_leaf=10, max_features='sqrt', random_state=42, n_jobs=-1),
        "XGBoost": XGBClassifier(
            n_estimators=100, max_depth=3, learning_rate=0.05,
            reg_alpha=5.0, reg_lambda=10.0, subsample=0.6,
            colsample_bytree=0.6, eval_metric='mlogloss' if n_classes > 2 else 'logloss',
            use_label_encoder=False, random_state=42, n_jobs=-1),
        "LightGBM": LGBMClassifier(
            n_estimators=100, max_depth=3, num_leaves=7,
            learning_rate=0.05, reg_alpha=5.0, reg_lambda=10.0,
            subsample=0.6, colsample_bytree=0.6,
            min_child_samples=30, random_state=42, verbose=-1, n_jobs=-1),
    }
    return models

def train_and_save(X, y, dataset_name, prefix, n_classes=2):
    """Train all models, evaluate, build stacking ensemble, save."""
    print(f"\n{'='*70}")
    print(f"Training: {dataset_name}")
    print(f"{'='*70}")
    print(f"Samples: {X.shape[0]}, Features: {X.shape[1]}, Classes: {n_classes}")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y)

    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    models = build_regularized_models(n_classes)
    best_acc = 0
    best_name = ""

    for name, model in models.items():
        print(f"  Training {name}...")
        model.fit(X_train_s, y_train)
        acc = evaluate_model(name, model, X_train_s, X_test_s, y_train, y_test,
                             avg='weighted' if n_classes > 2 else 'binary')
        if acc > best_acc:
            best_acc = acc
            best_name = name

    # Stacking Ensemble
    print(f"  Training Stacking Ensemble...")
    stacking = StackingClassifier(
        estimators=[
            ('rf', build_regularized_models(n_classes)["Random Forest"]),
            ('xgb', build_regularized_models(n_classes)["XGBoost"]),
            ('lgbm', build_regularized_models(n_classes)["LightGBM"]),
        ],
        final_estimator=LogisticRegression(C=0.1, max_iter=1000),
        cv=5, n_jobs=-1
    )
    stacking.fit(X_train_s, y_train)
    stack_acc = evaluate_model("Stacking Ensemble", stacking, X_train_s, X_test_s,
                               y_train, y_test,
                               avg='weighted' if n_classes > 2 else 'binary')

    # Cross-validation
    cv_scores = cross_val_score(stacking, X_train_s, y_train, cv=5, scoring='accuracy')
    print(f"  5-Fold CV: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")

    # Save
    joblib.dump(scaler, os.path.join(MODEL_DIR, f"{prefix}_scaler.pkl"))
    joblib.dump(stacking, os.path.join(MODEL_DIR, f"{prefix}_stacking.pkl"))
    for name, model in models.items():
        fname = name.lower().replace(" ", "_")
        joblib.dump(model, os.path.join(MODEL_DIR, f"{prefix}_{fname}.pkl"))
    print(f"  Models saved to models/ecg/{prefix}_*.pkl")
    return stack_acc


# ======================================================================
# DATASET 1: PTB-XL (5-class diagnostic classification)
# ======================================================================
def train_ptbxl():
    print("\n" + "="*70)
    print("DATASET 1: PTB-XL — Loading & Feature Extraction")
    print("="*70)
    ptbxl_path = os.path.join(DATASET_ROOT, "PTB-XL")
    csv_path = os.path.join(ptbxl_path, "ptbxl_database.csv")
    scp_path = os.path.join(ptbxl_path, "scp_statements.csv")

    if not os.path.exists(csv_path):
        print(f"  PTB-XL metadata not found at {csv_path}. Skipping.")
        return

    df = pd.read_csv(csv_path, index_col='ecg_id')
    scp_df = pd.read_csv(scp_path, index_col=0)

    # Get diagnostic superclasses
    diag_classes = scp_df[scp_df.diagnostic == 1.0]

    def get_superclass(scp_str):
        try:
            scp_dict = ast.literal_eval(scp_str)
        except:
            return None
        for key in scp_dict:
            if key in diag_classes.index:
                sc = diag_classes.loc[key, 'diagnostic_class']
                if pd.notna(sc):
                    return sc
        return None

    print("  Extracting diagnostic superclasses...")
    df['superclass'] = df['scp_codes'].apply(get_superclass)
    df = df.dropna(subset=['superclass'])
    print(f"  Records with valid superclass: {len(df)}")
    print(f"  Class distribution:\n{df['superclass'].value_counts().to_string()}")

    # Load waveform signals (100Hz — smaller files)
    print("  Loading 100Hz waveform signals (this may take a minute)...")
    import wfdb
    features_list = []
    labels = []
    count = 0
    max_samples = 5000  # Use subset for practical training time

    for idx, row in df.iterrows():
        if count >= max_samples:
            break
        try:
            rec_path = os.path.join(ptbxl_path, row['filename_lr'])
            record = wfdb.rdrecord(rec_path)
            signal = record.p_signal  # shape: (1000, 12) for 10s at 100Hz
            if signal is not None and signal.shape[0] > 0:
                feats = extract_signal_features(signal)
                features_list.append(feats)
                labels.append(row['superclass'])
                count += 1
                if count % 500 == 0:
                    print(f"    Processed {count}/{max_samples} records...")
        except Exception as e:
            continue

    print(f"  Successfully loaded {len(features_list)} ECG records")
    X = np.array(features_list)
    le = LabelEncoder()
    y = le.fit_transform(labels)
    n_classes = len(le.classes_)
    print(f"  Classes: {list(le.classes_)}")

    joblib.dump(le, os.path.join(MODEL_DIR, "ptbxl_label_encoder.pkl"))
    return train_and_save(X, y, "PTB-XL (5-class ECG Diagnostic)", "ptbxl", n_classes)


# ======================================================================
# DATASET 2: PTB Diagnostic ECG (Binary: Normal vs MI)
# ======================================================================
def train_ptb_diagnostic():
    print("\n" + "="*70)
    print("DATASET 2: PTB Diagnostic ECG — Loading & Feature Extraction")
    print("="*70)
    ptb_path = os.path.join(DATASET_ROOT, "PTB Diagnostic ECG")

    if not os.path.exists(ptb_path):
        print(f"  PTB Diagnostic folder not found. Skipping.")
        return

    csv_files = sorted(glob.glob(os.path.join(ptb_path, "*.csv")))
    print(f"  Found {len(csv_files)} CSV files")

    features_list = []
    labels = []

    for f in csv_files:
        try:
            data = pd.read_csv(f, header=None, nrows=5000)  # limit rows for speed
            signal = data.values
            if signal.shape[0] < 100:
                continue
            # Use first 12 columns (leads) if available, else all
            n_leads = min(signal.shape[1], 12)
            signal = signal[:, :n_leads]
            feats = extract_signal_features(signal)
            features_list.append(feats)

            # Label: files s0420-s0561 are healthy controls, rest are MI patients
            fname = os.path.basename(f)
            num = int(''.join(filter(str.isdigit, fname)))
            label = 0 if num >= 420 else 1  # 0=Normal, 1=MI
            labels.append(label)
        except Exception as e:
            continue

    print(f"  Successfully loaded {len(features_list)} patient records")

    if len(features_list) < 20:
        print("  Not enough data. Skipping PTB Diagnostic.")
        return

    # Ensure consistent feature length
    min_len = min(len(f) for f in features_list)
    features_list = [f[:min_len] for f in features_list]

    X = np.array(features_list)
    y = np.array(labels)
    print(f"  Normal: {sum(y==0)}, MI: {sum(y==1)}")

    return train_and_save(X, y, "PTB Diagnostic (Normal vs MI)", "ptb_diag", 2)


# ======================================================================
# DATASET 3: MIT-BIH Arrhythmia (5-class beat classification)
# ======================================================================
def train_mitbih():
    print("\n" + "="*70)
    print("DATASET 3: MIT-BIH Arrhythmia — Loading & Feature Extraction")
    print("="*70)
    mitbih_path = os.path.join(DATASET_ROOT, "MIT-BIH Arrhythmia")

    if not os.path.exists(mitbih_path):
        print(f"  MIT-BIH folder not found. Skipping.")
        return

    import wfdb

    # AAMI class mapping
    aami_map = {
        'N': 'N', 'L': 'N', 'R': 'N', 'e': 'N', 'j': 'N',  # Normal
        'A': 'S', 'a': 'S', 'J': 'S', 'S': 'S',              # Supraventricular
        'V': 'V', 'E': 'V',                                     # Ventricular
        'F': 'F',                                                 # Fusion
        '/': 'Q', 'f': 'Q', 'Q': 'Q',                          # Unknown
    }

    records_file = os.path.join(mitbih_path, "RECORDS")
    if not os.path.exists(records_file):
        print("  RECORDS file not found. Skipping.")
        return

    with open(records_file) as rf:
        record_names = [line.strip() for line in rf if line.strip()]

    print(f"  Found {len(record_names)} records")

    features_list = []
    labels = []
    window = 90  # samples around each beat (360Hz * 0.25s)

    for rec_name in record_names:
        try:
            rec_path = os.path.join(mitbih_path, rec_name)
            record = wfdb.rdrecord(rec_path)
            annotation = wfdb.rdann(rec_path, 'atr')

            signal = record.p_signal
            if signal is None:
                continue

            for i, (sample, symbol) in enumerate(zip(annotation.sample, annotation.symbol)):
                if symbol not in aami_map:
                    continue
                aami_class = aami_map[symbol]
                start = max(0, sample - window)
                end = min(len(signal), sample + window)
                segment = signal[start:end]

                if segment.shape[0] < window:
                    continue

                feats = extract_signal_features(segment)
                features_list.append(feats)
                labels.append(aami_class)
        except Exception as e:
            continue

    print(f"  Extracted {len(features_list)} heartbeat segments")

    if len(features_list) < 100:
        print("  Not enough beats extracted. Skipping.")
        return

    # Ensure consistent feature length
    min_len = min(len(f) for f in features_list)
    features_list = [f[:min_len] for f in features_list]

    X = np.array(features_list)
    le = LabelEncoder()
    y = le.fit_transform(labels)
    n_classes = len(le.classes_)
    print(f"  Classes: {list(le.classes_)} — {dict(zip(le.classes_, np.bincount(y)))}")

    # Subsample if too large (MIT-BIH can have 100k+ beats)
    if len(X) > 20000:
        print(f"  Subsampling to 20000 for practical training...")
        np.random.seed(42)
        idx = np.random.choice(len(X), 20000, replace=False)
        X, y = X[idx], y[idx]

    joblib.dump(le, os.path.join(MODEL_DIR, "mitbih_label_encoder.pkl"))
    return train_and_save(X, y, "MIT-BIH Arrhythmia (5-class Beat)", "mitbih", n_classes)


# ======================================================================
# DATASET 4: Chapman ECG (Multi-label rhythm classification)
# ======================================================================
def train_chapman():
    print("\n" + "="*70)
    print("DATASET 4: Chapman ECG — Loading & Feature Extraction")
    print("="*70)
    chapman_path = os.path.join(DATASET_ROOT, "Chapman ECG")

    if not os.path.exists(chapman_path):
        print(f"  Chapman ECG folder not found. Skipping.")
        return

    from scipy.io import loadmat

    hea_files = sorted(glob.glob(os.path.join(chapman_path, "*.hea")))
    print(f"  Found {len(hea_files)} .hea files")

    features_list = []
    labels = []

    for hea_path in hea_files[:3000]:  # Limit for practical training time
        try:
            # Parse .hea for diagnosis
            with open(hea_path, 'r') as f:
                lines = f.readlines()
            dx_line = [l for l in lines if l.startswith('#Dx:')]
            if not dx_line:
                continue
            dx_codes = dx_line[0].replace('#Dx:', '').strip().split(',')

            # Simple mapping of SNOMED codes to classes
            # Common Chapman codes:
            snomed_map = {
                '426783006': 'SR',      # Sinus rhythm
                '164889003': 'AF',      # Atrial fibrillation
                '164890007': 'AFL',     # Atrial flutter
                '427084000': 'ST',      # Sinus tachycardia
                '426177001': 'SB',      # Sinus bradycardia
                '427393009': 'SB',      # Sinus bradycardia variant
                '284470004': 'PAC',     # Premature atrial contraction
                '164884008': 'PVC',     # Premature ventricular contraction
                '59118001': 'RBBB',     # Right bundle branch block
                '164909002': 'LBBB',    # Left bundle branch block
            }

            primary_label = None
            for code in dx_codes:
                code = code.strip()
                if code in snomed_map:
                    primary_label = snomed_map[code]
                    break
            if primary_label is None:
                primary_label = 'OTHER'

            # Load .mat signal
            mat_path = hea_path.replace('.hea', '.mat')
            if not os.path.exists(mat_path):
                continue
            mat_data = loadmat(mat_path)
            signal = mat_data['val']  # shape: (12, N)
            if signal.ndim == 2:
                signal = signal.T  # -> (N, 12)

            feats = extract_signal_features(signal)
            features_list.append(feats)
            labels.append(primary_label)
        except Exception as e:
            continue

    print(f"  Successfully loaded {len(features_list)} Chapman ECG records")

    if len(features_list) < 100:
        print("  Not enough data. Skipping Chapman.")
        return

    # Filter to classes with enough samples
    label_counts = pd.Series(labels).value_counts()
    valid_classes = label_counts[label_counts >= 10].index.tolist()
    mask = [l in valid_classes for l in labels]
    features_filtered = [f for f, m in zip(features_list, mask) if m]
    labels_filtered = [l for l, m in zip(labels, mask) if m]

    # Ensure consistent feature length
    min_len = min(len(f) for f in features_filtered)
    features_filtered = [f[:min_len] for f in features_filtered]

    X = np.array(features_filtered)
    le = LabelEncoder()
    y = le.fit_transform(labels_filtered)
    n_classes = len(le.classes_)
    print(f"  Classes: {list(le.classes_)}")
    print(f"  Distribution: {dict(zip(le.classes_, np.bincount(y)))}")

    joblib.dump(le, os.path.join(MODEL_DIR, "chapman_label_encoder.pkl"))
    return train_and_save(X, y, "Chapman ECG (Rhythm Classification)", "chapman", n_classes)


# ======================================================================
# MAIN
# ======================================================================
if __name__ == "__main__":
    print("=" * 70)
    print("CardioAI — ECG Dataset Training Pipeline (Regularized)")
    print("=" * 70)

    results = {}

    try:
        acc = train_ptbxl()
        if acc: results["PTB-XL"] = acc
    except Exception as e:
        print(f"  PTB-XL failed: {e}")

    try:
        acc = train_ptb_diagnostic()
        if acc: results["PTB Diagnostic"] = acc
    except Exception as e:
        print(f"  PTB Diagnostic failed: {e}")

    try:
        acc = train_mitbih()
        if acc: results["MIT-BIH"] = acc
    except Exception as e:
        print(f"  MIT-BIH failed: {e}")

    try:
        acc = train_chapman()
        if acc: results["Chapman"] = acc
    except Exception as e:
        print(f"  Chapman failed: {e}")

    print("\n" + "=" * 70)
    print("SUMMARY — ECG Training Complete!")
    print("=" * 70)
    for name, acc in results.items():
        print(f"  {name:<20} Stacking Ensemble Test Accuracy: {acc:.4f}")
    print(f"\n  All models saved to: backend/models/ecg/")
    print("=" * 70)
