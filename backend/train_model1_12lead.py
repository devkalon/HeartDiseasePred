"""
CardioAI — Model 1: 12-Lead Multi-Dataset Clinical & Rhythm Model
Combines PTB-XL (PhysioNet) + Chapman ECG + PTB Diagnostic into a single 12-lead 1D-ResNet.
Output Classes (7): NORM, MI, STTC, CD, HYP, AFIB, ARRH
"""
import os
from ptb_labels import training_records
import sys
BASE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE)

import ast
import json
import time
import glob
import numpy as np
import pandas as pd
from scipy.io import loadmat
import wfdb
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.metrics import roc_auc_score, f1_score, precision_score, recall_score, accuracy_score

from ecg_model import ECGResNet1D
from ecg_preprocessor import butter_bandpass_filter, zscore_normalize, standardize_leads, resample_signal

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"[*] Training Device: {device}", flush=True)

DATASET_ROOT = os.path.join(BASE, "..", "Dataset", "ECG Dataset")
MODEL_DIR = os.path.join(BASE, "models", "ecg")
os.makedirs(MODEL_DIR, exist_ok=True)

CLASSES = ECGResNet1D.CLASSES_12LEAD
CLASS_MAP = {c: i for i, c in enumerate(CLASSES)}

class ECG12LeadDataset(Dataset):
    def __init__(self, signals: np.ndarray, labels: np.ndarray):
        self.signals = torch.tensor(signals, dtype=torch.float32)
        self.labels = torch.tensor(labels, dtype=torch.float32)

    def __len__(self):
        return len(self.signals)

    def __getitem__(self, idx):
        return self.signals[idx], self.labels[idx]

def load_ptbxl(max_records: int = 1500):
    print("  -> [1/3] Loading PTB-XL...", flush=True)
    ptbxl_path = os.path.join(DATASET_ROOT, "PTB-XL")
    csv_path = os.path.join(ptbxl_path, "ptbxl_database.csv")
    scp_path = os.path.join(ptbxl_path, "scp_statements.csv")

    df = pd.read_csv(csv_path, index_col='ecg_id')
    scp_df = pd.read_csv(scp_path, index_col=0)
    diag_classes = scp_df[scp_df.diagnostic == 1.0]

    def extract_superclasses(scp_str):
        try:
            scp_dict = ast.literal_eval(scp_str)
        except:
            return []
        classes = set()
        for key in scp_dict:
            if key in diag_classes.index:
                sc = diag_classes.loc[key, 'diagnostic_class']
                if pd.notna(sc) and sc in CLASS_MAP:
                    classes.add(sc)
        return list(classes)

    df['superclasses'] = df['scp_codes'].apply(extract_superclasses)
    df = df[df['superclasses'].apply(len) > 0]
    
    # Balanced sample
    selected = df.sample(n=min(len(df), max_records), random_state=42)

    X, y, folds = [], [], []
    for _, row in selected.iterrows():
        try:
            rec_path = os.path.join(ptbxl_path, row['filename_lr'])
            rec = wfdb.rdrecord(rec_path)
            sig = rec.p_signal.T.astype(np.float32) # (12, 1000)
            sig = butter_bandpass_filter(sig, 0.5, 40.0, 100.0)
            sig = zscore_normalize(sig)

            vec = np.zeros(len(CLASSES), dtype=np.float32)
            for sc in row['superclasses']:
                vec[CLASS_MAP[sc]] = 1.0

            X.append(sig)
            y.append(vec)
            folds.append(int(row['strat_fold']))
        except:
            continue
    print(f"     Loaded {len(X)} records from PTB-XL.", flush=True)
    return X, y, folds

def load_chapman(max_records: int = 1200):
    print("  -> [2/3] Loading Chapman ECG (Rhythm & Conduction)...", flush=True)
    chap_dir = os.path.join(DATASET_ROOT, "Chapman ECG")
    hea_files = glob.glob(os.path.join(chap_dir, "*.hea"))

    snomed_map = {
        '426783006': ['NORM'],                     # Sinus Rhythm
        '164889003': ['AFIB'],                     # Atrial Fibrillation
        '164890007': ['AFIB'],                     # Atrial Flutter
        '426177001': ['ARRH'],                     # Sinus Bradycardia
        '427084000': ['ARRH'],                     # Sinus Tachycardia
        '284470004': ['ARRH'],                     # PAC
        '164884008': ['ARRH'],                     # PVC
        '59118001': ['CD'],                        # RBBB
        '164909002': ['CD'],                       # LBBB
    }

    X, y, folds = [], [], []
    count = 0
    np.random.seed(42)
    np.random.shuffle(hea_files)

    for hea in hea_files:
        if count >= max_records: break
        try:
            with open(hea, 'r') as f:
                lines = f.readlines()
            dx_lines = [l for l in lines if l.startswith('#Dx:')]
            if not dx_lines: continue
            codes = dx_lines[0].replace('#Dx:', '').strip().split(',')
            
            matched = set()
            for c in codes:
                c = c.strip()
                if c in snomed_map:
                    matched.update(snomed_map[c])

            if not matched: continue

            mat_file = hea.replace('.hea', '.mat')
            mat = loadmat(mat_file)
            raw = mat['val'].astype(np.float32) # (12, 5000)
            if raw.shape[0] != 12: raw = raw.T

            # Resample 5000 (500Hz) -> 1000 (100Hz)
            sig = raw[:, ::5]
            sig = butter_bandpass_filter(sig, 0.5, 40.0, 100.0)
            sig = zscore_normalize(sig)

            vec = np.zeros(len(CLASSES), dtype=np.float32)
            for m in matched:
                vec[CLASS_MAP[m]] = 1.0

            fold = 10 if (count % 10 == 0) else (9 if count % 10 == 1 else 1)
            X.append(sig)
            y.append(vec)
            folds.append(fold)
            count += 1
        except:
            continue
    print(f"     Loaded {len(X)} records from Chapman ECG.", flush=True)
    return X, y, folds

def load_ptb_diagnostic(max_records: int = 400):
    print("  -> [3/3] Loading PTB Diagnostic ECG...", flush=True)
    ptb_dir = os.path.join(DATASET_ROOT, "PTB Diagnostic ECG")
    X, y, folds = [], [], []
    count = 0
    for f, diagnosis, fold in training_records(ptb_dir):
        if count >= max_records: break
        try:
            df = pd.read_csv(f, nrows=10000) # 10s at 1000Hz
            if len(df) < 2000: continue
            raw = df.iloc[:, :12].values.T.astype(np.float32) # (12, N)
            
            # Resample 1000Hz -> 100Hz (1000 samples)
            sig = resample_signal(raw, target_length=1000)
            sig = butter_bandpass_filter(sig, 0.5, 40.0, 100.0)
            sig = zscore_normalize(sig)

            vec = np.zeros(len(CLASSES), dtype=np.float32)
            vec[CLASS_MAP[diagnosis]] = 1.0
            X.append(sig)
            y.append(vec)
            folds.append(fold)
            count += 1
        except:
            continue
    print(f"     Loaded {len(X)} records from PTB Diagnostic.", flush=True)
    return X, y, folds

def train_model1():
    print("=" * 75)
    print("CARDIOAI — MODEL 1: MULTI-DATASET 12-LEAD RESNET (PTB-XL + CHAPMAN + PTB)")
    print("=" * 75, flush=True)

    torch.manual_seed(42)
    X1, y1, f1 = load_ptbxl(1500)
    X2, y2, f2 = load_chapman(1000)
    X3, y3, f3 = load_ptb_diagnostic(549)
    if not all((X1, X2, X3)):
        raise ValueError("Missing ECG cohort, refusing to generate incomplete weights")

    X_all = X1 + X2 + X3
    y_all = y1 + y2 + y3
    folds = f1 + f2 + f3

    X_train, y_train = [], []
    X_val, y_val = [], []
    X_test, y_test = [], []

    sample_cases = {}

    for sig, vec, fold in zip(X_all, y_all, folds):
        if fold == 10:
            X_test.append(sig)
            y_test.append(vec)
        elif fold == 9:
            X_val.append(sig)
            y_val.append(vec)
        else:
            X_train.append(sig)
            y_train.append(vec)

        # Build sample cases for each class
        for i, c in enumerate(CLASSES):
            if vec[i] == 1.0 and c not in sample_cases:
                sample_cases[c] = {
                    "source": "12-Lead Multi-Dataset Benchmark",
                    "class": c,
                    "title": ECGResNet1D.CLASS_DESCRIPTIONS_12LEAD[c],
                    "signal": np.round(sig[:, ::4], 3).tolist() # (12, 250) for UI
                }

    print(f"[*] Total Cohort: {len(X_all)} | Train: {len(X_train)} | Val: {len(X_val)} | Test: {len(X_test)}", flush=True)

    # Save benchmark sample cases
    with open(os.path.join(MODEL_DIR, "sample_cases_12lead.json"), "w") as sf:
        json.dump(sample_cases, sf, indent=2)

    train_loader = DataLoader(ECG12LeadDataset(np.array(X_train), np.array(y_train)), batch_size=64, shuffle=True)
    val_loader   = DataLoader(ECG12LeadDataset(np.array(X_val), np.array(y_val)), batch_size=64, shuffle=False)
    test_loader  = DataLoader(ECG12LeadDataset(np.array(X_test), np.array(y_test)), batch_size=64, shuffle=False)

    model = ECGResNet1D(in_channels=12, num_classes=len(CLASSES)).to(device)

    # Class weights for imbalance
    y_arr = np.array(y_train)
    pos = y_arr.sum(axis=0)
    neg = len(y_arr) - pos
    weights = torch.tensor(neg / np.maximum(pos, 1.0), dtype=torch.float32).to(device)
    weights = torch.clamp(weights, min=0.5, max=5.0)

    criterion = nn.BCEWithLogitsLoss(pos_weight=weights)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-3)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=6)

    epochs = 6
    best_loss = float("inf")
    best_path = os.path.join(MODEL_DIR, "model1_12lead_resnet.pt")

    for ep in range(1, epochs + 1):
        model.train()
        tr_loss = 0.0
        for x_b, y_b in train_loader:
            x_b, y_b = x_b.to(device), y_b.to(device)
            optimizer.zero_grad()
            logits = model(x_b)
            loss = criterion(logits, y_b)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            tr_loss += loss.item() * len(x_b)
        tr_loss /= len(X_train)

        # Validation
        model.eval()
        v_loss = 0.0
        v_preds, v_targets = [], []
        with torch.no_grad():
            for x_b, y_b in val_loader:
                x_b, y_b = x_b.to(device), y_b.to(device)
                logits = model(x_b)
                v_loss += criterion(logits, y_b).item() * len(x_b)
                v_preds.append(torch.sigmoid(logits).cpu().numpy())
                v_targets.append(y_b.cpu().numpy())
        v_loss /= len(X_val)
        v_preds = np.vstack(v_preds)
        v_targets = np.vstack(v_targets)

        try:
            val_auc = roc_auc_score(v_targets, v_preds, average='macro')
        except: val_auc = 0.5

        scheduler.step()
        print(f"  Epoch {ep:02d}/{epochs:02d} | Train: {tr_loss:.4f} | Val: {v_loss:.4f} | Val AUC: {val_auc:.4f}", flush=True)

        if v_loss < best_loss:
            best_loss = v_loss
            torch.save(model.state_dict(), best_path)

    # Test evaluation
    model.load_state_dict(torch.load(best_path))
    model.eval()

    te_preds, te_targets = [], []
    with torch.no_grad():
        for x_b, y_b in test_loader:
            x_b = x_b.to(device)
            logits = model(x_b)
            te_preds.append(torch.sigmoid(logits).cpu().numpy())
            te_targets.append(y_b.cpu().numpy())

    te_preds = np.vstack(te_preds)
    te_targets = np.vstack(te_targets)
    bin_preds = (te_preds >= 0.5).astype(int)

    macro_auc = float(roc_auc_score(te_targets, te_preds, average='macro'))
    class_metrics = {}
    print("\n" + "="*75)
    print(f"[*] MODEL 1 FINAL TEST RESULTS (Macro ROC-AUC: {macro_auc:.4f}):")
    for i, c in enumerate(CLASSES):
        auc = float(roc_auc_score(te_targets[:, i], te_preds[:, i]))
        f1  = float(f1_score(te_targets[:, i], bin_preds[:, i], zero_division=0))
        rec = float(recall_score(te_targets[:, i], bin_preds[:, i], zero_division=0))
        prec = float(precision_score(te_targets[:, i], bin_preds[:, i], zero_division=0))
        class_metrics[c] = {"auc": round(auc, 4), "f1": round(f1, 4), "recall": round(rec, 4), "precision": round(prec, 4)}
        print(f"  Class [{c:<5}] AUC: {auc:.4f} | F1: {f1:.4f} | Sens: {rec:.4f} | Prec: {prec:.4f}")

    metrics_path = os.path.join(MODEL_DIR, "model1_12lead_metrics.json")
    with open(metrics_path, "w") as mf:
        json.dump({
            "model": "12-Lead Multi-Dataset ResNet",
            "datasets": "PTB-XL + Chapman ECG + PTB Diagnostic",
            "ptb_labels": "PhysioNet ptbdb/1.0.0 Reason for admission, patient-grouped",
            "cohort_sizes": [len(X1), len(X2), len(X3)],
            "split_sizes": {"train": len(X_train), "validation": len(X_val), "test": len(X_test)},
            "macro_auc": round(macro_auc, 4),
            "classes": CLASSES,
            "class_metrics": class_metrics
        }, mf, indent=2)
    print(f"[*] Model 1 saved to: {best_path}")

if __name__ == "__main__":
    train_model1()
