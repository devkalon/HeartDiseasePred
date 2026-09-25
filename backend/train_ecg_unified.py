"""
CardioAI — Unified ECG Dataset Training Pipeline
Combines PTB-XL, PTB Diagnostic, MIT-BIH, and Chapman ECG into a single
Universal 'Normal vs Abnormal' dataset and trains heavily regularized models.
"""
import pandas as pd
import numpy as np
import os
import ast
import glob
import warnings
import joblib
from scipy.stats import kurtosis, skew
from scipy.io import loadmat
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, StackingClassifier
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
warnings.filterwarnings('ignore')

BASE = os.path.dirname(os.path.abspath(__file__))
DATASET_ROOT = os.path.join(BASE, "..", "Dataset", "ECG Dataset")
MODEL_DIR = os.path.join(BASE, "models", "ecg_unified")
os.makedirs(MODEL_DIR, exist_ok=True)

# Try to import wfdb, gracefully handle if not installed properly (though it should be)
try:
    import wfdb
    WFDB_AVAILABLE = True
except ImportError:
    WFDB_AVAILABLE = False
    print("WARNING: wfdb library not found. MIT-BIH and PTB-XL will be skipped.")


def extract_signal_features(signal, target_leads=12):
    """
    Extract statistical features from a multi-lead ECG signal.
    Forces exactly `target_leads` leads (pads with 0s or truncates) so all datasets align.
    """
    features = []
    if signal.ndim == 1:
        signal = signal.reshape(-1, 1)
        
    n_leads = signal.shape[1]
    
    for lead_idx in range(target_leads):
        if lead_idx < n_leads:
            lead = signal[:, lead_idx]
        else:
            # Pad missing leads with 0s if dataset has < target_leads (e.g. MIT-BIH is usually 2 leads)
            lead = np.zeros(signal.shape[0])
            
        features.extend([
            np.mean(lead), np.std(lead), np.min(lead), np.max(lead),
            np.median(lead), kurtosis(lead), skew(lead),
            np.percentile(lead, 25) if len(lead)>0 else 0, 
            np.percentile(lead, 75) if len(lead)>0 else 0,
            np.max(lead) - np.min(lead) if len(lead)>0 else 0,
        ])
    return features


def load_ptbxl(max_samples=2000):
    print(f"  [1/4] Loading PTB-XL (Target: {max_samples} samples)...")
    if not WFDB_AVAILABLE: return [], []
    
    ptbxl_path = os.path.join(DATASET_ROOT, "PTB-XL")
    csv_path = os.path.join(ptbxl_path, "ptbxl_database.csv")
    scp_path = os.path.join(ptbxl_path, "scp_statements.csv")
    
    if not os.path.exists(csv_path): return [], []
    
    df = pd.read_csv(csv_path, index_col='ecg_id')
    scp_df = pd.read_csv(scp_path, index_col=0)
    diag_classes = scp_df[scp_df.diagnostic == 1.0]

    def get_superclass(scp_str):
        try:
            scp_dict = ast.literal_eval(scp_str)
            for key in scp_dict:
                if key in diag_classes.index:
                    sc = diag_classes.loc[key, 'diagnostic_class']
                    if pd.notna(sc): return sc
        except: pass
        return None

    df['superclass'] = df['scp_codes'].apply(get_superclass)
    df = df.dropna(subset=['superclass'])
    
    features, labels = [], []
    count = 0
    # Balance classes manually
    norm_count = 0
    abnorm_count = 0
    
    for idx, row in df.iterrows():
        if count >= max_samples: break
            
        label = 0 if row['superclass'] == 'NORM' else 1
        
        # Keep it somewhat balanced
        if label == 0 and norm_count > max_samples // 2: continue
        if label == 1 and abnorm_count > max_samples // 2: continue
            
        try:
            rec_path = os.path.join(ptbxl_path, row['filename_lr'])
            record = wfdb.rdrecord(rec_path)
            signal = record.p_signal
            if signal is not None:
                feats = extract_signal_features(signal, target_leads=12)
                features.append(feats)
                labels.append(label)
                if label == 0: norm_count += 1
                else: abnorm_count += 1
                count += 1
        except: continue
            
    print(f"    -> Extracted {len(features)} records (Normal: {norm_count}, Abnormal: {abnorm_count})")
    return features, labels


def load_ptb_diagnostic(max_samples=500):
    print(f"  [2/4] Loading PTB Diagnostic (Target: {max_samples} samples)...")
    ptb_path = os.path.join(DATASET_ROOT, "PTB Diagnostic ECG")
    if not os.path.exists(ptb_path): return [], []

    csv_files = sorted(glob.glob(os.path.join(ptb_path, "*.csv")))
    features, labels = [], []
    count = 0
    
    for f in csv_files:
        if count >= max_samples: break
        try:
            data = pd.read_csv(f, header=None, nrows=2000)
            signal = data.values
            if signal.shape[0] < 100: continue
                
            fname = os.path.basename(f)
            num = int(''.join(filter(str.isdigit, fname)))
            label = 0 if num >= 420 else 1  # 0=Normal, 1=MI
            
            feats = extract_signal_features(signal, target_leads=12)
            features.append(feats)
            labels.append(label)
            count += 1
        except: continue
            
    print(f"    -> Extracted {len(features)} records")
    return features, labels


def load_mitbih(max_samples=2000):
    print(f"  [3/4] Loading MIT-BIH Arrhythmia (Target: {max_samples} beats)...")
    if not WFDB_AVAILABLE: return [], []
    
    mitbih_path = os.path.join(DATASET_ROOT, "MIT-BIH Arrhythmia")
    records_file = os.path.join(mitbih_path, "RECORDS")
    if not os.path.exists(records_file): return [], []

    with open(records_file) as rf:
        record_names = [line.strip() for line in rf if line.strip()]

    aami_map = {
        'N': 0, 'L': 0, 'R': 0, 'e': 0, 'j': 0,  # Normal (0)
        'A': 1, 'a': 1, 'J': 1, 'S': 1,          # Abnormal (1)
        'V': 1, 'E': 1, 'F': 1, '/': 1, 'f': 1, 'Q': 1
    }

    features, labels = [], []
    window = 90
    norm_count = 0
    abnorm_count = 0

    for rec_name in record_names:
        if len(features) >= max_samples: break
        try:
            rec_path = os.path.join(mitbih_path, rec_name)
            record = wfdb.rdrecord(rec_path)
            annotation = wfdb.rdann(rec_path, 'atr')
            signal = record.p_signal
            if signal is None: continue

            for sample, symbol in zip(annotation.sample, annotation.symbol):
                if len(features) >= max_samples: break
                if symbol not in aami_map: continue
                    
                label = aami_map[symbol]
                
                # Keep balanced
                if label == 0 and norm_count > max_samples // 2: continue
                if label == 1 and abnorm_count > max_samples // 2: continue

                start = max(0, sample - window)
                end = min(len(signal), sample + window)
                segment = signal[start:end]
                
                if segment.shape[0] < window: continue

                feats = extract_signal_features(segment, target_leads=12)
                features.append(feats)
                labels.append(label)
                if label == 0: norm_count += 1
                else: abnorm_count += 1
        except: continue
            
    print(f"    -> Extracted {len(features)} beats (Normal: {norm_count}, Abnormal: {abnorm_count})")
    return features, labels


def load_chapman(max_samples=2000):
    print(f"  [4/4] Loading Chapman ECG (Target: {max_samples} samples)...")
    chapman_path = os.path.join(DATASET_ROOT, "Chapman ECG")
    if not os.path.exists(chapman_path): return [], []

    hea_files = sorted(glob.glob(os.path.join(chapman_path, "*.hea")))
    features, labels = [], []
    count = 0
    
    snomed_map = {
        '426783006': 0,      # Sinus rhythm = Normal (0)
        '164889003': 1,      # Atrial fibrillation = Abnormal (1)
        '164890007': 1,      # Atrial flutter = Abnormal (1)
        '427084000': 1,      # Sinus tachycardia
        '426177001': 1,      # Sinus bradycardia
        '427393009': 1,      # Sinus bradycardia variant
        '284470004': 1,      # Premature atrial contraction
        '164884008': 1,      # Premature ventricular contraction
        '59118001': 1,       # RBBB
        '164909002': 1,      # LBBB
    }

    norm_count = 0
    abnorm_count = 0

    for hea_path in hea_files:
        if count >= max_samples: break
        try:
            with open(hea_path, 'r') as f:
                lines = f.readlines()
            dx_line = [l for l in lines if l.startswith('#Dx:')]
            if not dx_line: continue
            dx_codes = dx_line[0].replace('#Dx:', '').strip().split(',')

            label = 1 # Default abnormal if unknown
            for code in dx_codes:
                code = code.strip()
                if code in snomed_map:
                    label = snomed_map[code]
                    break
                    
            if label == 0 and norm_count > max_samples // 2: continue
            if label == 1 and abnorm_count > max_samples // 2: continue

            mat_path = hea_path.replace('.hea', '.mat')
            if not os.path.exists(mat_path): continue
            mat_data = loadmat(mat_path)
            signal = mat_data['val']
            if signal.ndim == 2: signal = signal.T 

            feats = extract_signal_features(signal, target_leads=12)
            features.append(feats)
            labels.append(label)
            if label == 0: norm_count += 1
            else: abnorm_count += 1
            count += 1
        except: continue
            
    print(f"    -> Extracted {len(features)} records (Normal: {norm_count}, Abnormal: {abnorm_count})")
    return features, labels


def train_unified_model():
    print("=" * 70)
    print("CardioAI — Unified Universal ECG Training Pipeline")
    print("Task: Binary Classification (0 = Normal, 1 = Abnormal)")
    print("=" * 70)
    
    # Load and combine all datasets
    X_ptbxl, y_ptbxl = load_ptbxl(2000)
    X_ptbd, y_ptbd = load_ptb_diagnostic(500)
    X_mit, y_mit = load_mitbih(2000)
    X_chap, y_chap = load_chapman(2000)
    
    # Combine
    X_all = X_ptbxl + X_ptbd + X_mit + X_chap
    y_all = y_ptbxl + y_ptbd + y_mit + y_chap
    
    if not X_all:
        print("ERROR: No data extracted.")
        return

    X = np.array(X_all)
    y = np.array(y_all)
    
    print("-" * 70)
    print(f"Total Unified Dataset Size: {X.shape[0]} samples, {X.shape[1]} features")
    print(f"Class Distribution: Normal (0): {sum(y==0)}, Abnormal (1): {sum(y==1)}")
    print("-" * 70)
    
    # Split & Scale
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)
    
    # Heavily Regularized Models
    print("Training Heavily Regularized Stacking Ensemble...")
    
    rf = RandomForestClassifier(
        n_estimators=100, max_depth=5, min_samples_split=20, 
        min_samples_leaf=10, random_state=42, n_jobs=-1)
        
    xgb = XGBClassifier(
        n_estimators=100, max_depth=3, learning_rate=0.05,
        reg_alpha=5.0, reg_lambda=10.0, subsample=0.6, colsample_bytree=0.6,
        random_state=42, n_jobs=-1, eval_metric='logloss')
        
    lgbm = LGBMClassifier(
        n_estimators=100, max_depth=3, num_leaves=7,
        learning_rate=0.05, reg_alpha=5.0, reg_lambda=10.0,
        subsample=0.6, colsample_bytree=0.6, min_child_samples=30,
        random_state=42, verbose=-1, n_jobs=-1)
        
    stacking = StackingClassifier(
        estimators=[('rf', rf), ('xgb', xgb), ('lgbm', lgbm)],
        final_estimator=LogisticRegression(C=0.1, max_iter=1000),
        cv=5, n_jobs=-1
    )
    
    stacking.fit(X_train_s, y_train)
    
    # Evaluation
    train_acc = accuracy_score(y_train, stacking.predict(X_train_s))
    y_pred = stacking.predict(X_test_s)
    test_acc = accuracy_score(y_test, y_pred)
    margin = train_acc - test_acc
    status = "Balanced" if abs(margin) < 0.04 else ("Slight Overfit" if margin > 0 else "Underfit")
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)
    
    print("\n" + "=" * 70)
    print("FINAL EVALUATION - UNIVERSAL UNIFIED MODEL")
    print("=" * 70)
    print(f"Train Accuracy : {train_acc:.4f}")
    print(f"Test Accuracy  : {test_acc:.4f}")
    print(f"Overfit Margin : {margin:+.4f} ({status})")
    print(f"Precision      : {prec:.4f}")
    print(f"Recall         : {rec:.4f}")
    print(f"F1 Score       : {f1:.4f}")
    
    cv_scores = cross_val_score(stacking, X_train_s, y_train, cv=5, scoring='accuracy')
    print(f"5-Fold CV Acc  : {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})")
    
    # Save
    joblib.dump(scaler, os.path.join(MODEL_DIR, "unified_scaler.pkl"))
    joblib.dump(stacking, os.path.join(MODEL_DIR, "unified_stacking.pkl"))
    print("\nModel successfully saved to backend/models/ecg_unified/unified_stacking.pkl")
    print("=" * 70)

if __name__ == "__main__":
    train_unified_model()
