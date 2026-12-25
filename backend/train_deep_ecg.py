"""
CardioAI — Deep 12-Lead ECG Training Pipeline (1D-ResNet)
Trains a 1D Residual Convolutional Network on PTB-XL with Inter-Patient Split.
Targets: NORM (Normal), MI (Myocardial Infarction), STTC (ST/T changes), CD (Conduction Disturbance), HYP (Hypertrophy).
"""
import os
import sys
BASE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE)
import ast
import json
import time
import numpy as np
import pandas as pd
import wfdb
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.metrics import roc_auc_score, f1_score, precision_score, recall_score, accuracy_score

from ecg_model import ECGResNet1D
from ecg_preprocessor import butter_bandpass_filter, zscore_normalize

# Device setup
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"[*] Training Device: {device}", flush=True)

DATASET_ROOT = os.path.join(BASE, "..", "Dataset", "ECG Dataset", "PTB-XL")
MODEL_DIR = os.path.join(BASE, "models", "ecg")
os.makedirs(MODEL_DIR, exist_ok=True)

SUPERCLASSES = ["NORM", "MI", "STTC", "CD", "HYP"]
SUPERCLASS_MAP = {sc: idx for idx, sc in enumerate(SUPERCLASSES)}

class ECGDataset(Dataset):
    def __init__(self, signals: np.ndarray, labels: np.ndarray):
        self.signals = torch.tensor(signals, dtype=torch.float32)
        self.labels = torch.tensor(labels, dtype=torch.float32)

    def __len__(self):
        return len(self.signals)

    def __getitem__(self, idx):
        return self.signals[idx], self.labels[idx]

def load_ptbxl_data(max_per_class: int = 800):
    print("=" * 70)
    print("Loading PTB-XL Dataset (100 Hz / 12-Lead / Standard PhysioNet Split)")
    print("=" * 70)

    csv_path = os.path.join(DATASET_ROOT, "ptbxl_database.csv")
    scp_path = os.path.join(DATASET_ROOT, "scp_statements.csv")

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
                if pd.notna(sc) and sc in SUPERCLASS_MAP:
                    classes.add(sc)
        return list(classes)

    df['superclasses'] = df['scp_codes'].apply(extract_superclasses)
    df = df[df['superclasses'].apply(len) > 0]
    print(f"[*] Found {len(df)} records with verified diagnostic superclasses.")

    # Stratified class balancing
    selected_indices = set()
    for sc in SUPERCLASSES:
        sc_subset = df[df['superclasses'].apply(lambda s: sc in s)]
        take = min(len(sc_subset), max_per_class)
        sampled = sc_subset.sample(n=take, random_state=42)
        selected_indices.update(sampled.index)

    df_selected = df.loc[list(selected_indices)].copy()
    print(f"[*] Balanced training cohort selected: {len(df_selected)} records.")

    # Load waveforms
    X_train, y_train = [], []
    X_val, y_val = [], []
    X_test, y_test = [], []

    sample_cases = {}
    loaded_count = 0
    t0 = time.time()

    for ecg_id, row in df_selected.iterrows():
        try:
            rec_path = os.path.join(DATASET_ROOT, row['filename_lr'])
            record = wfdb.rdrecord(rec_path)
            raw = record.p_signal  # (1000, 12)
            if raw is None or raw.shape != (1000, 12):
                continue

            # (12, 1000)
            sig = raw.T.astype(np.float32)
            sig = butter_bandpass_filter(sig, lowcut=0.5, highcut=40.0, fs=100.0, order=2)
            sig = zscore_normalize(sig)

            # Multi-hot label vector
            label_vec = np.zeros(len(SUPERCLASSES), dtype=np.float32)
            for sc in row['superclasses']:
                label_vec[SUPERCLASS_MAP[sc]] = 1.0

            fold = int(row['strat_fold'])
            if fold in [9]:
                X_val.append(sig)
                y_val.append(label_vec)
            elif fold in [10]:
                X_test.append(sig)
                y_test.append(label_vec)
            else:
                X_train.append(sig)
                y_train.append(label_vec)

            # Save representative benchmark samples for UI demo
            for sc in row['superclasses']:
                if sc not in sample_cases:
                    sample_cases[sc] = {
                        "ecg_id": int(ecg_id),
                        "patient_id": int(row['patient_id']),
                        "age": int(row['age']) if pd.notna(row['age']) else 55,
                        "sex": "Male" if row['sex'] == 0 else "Female",
                        "diagnostic_classes": row['superclasses'],
                        "report": str(row.get('report', f'Diagnostic finding: {sc}')),
                        "signal": np.round(sig[:, ::4], 3).tolist()  # 250 points per lead for UI
                    }

            loaded_count += 1
            if loaded_count % 500 == 0:
                print(f"    Loaded {loaded_count}/{len(df_selected)} waveforms ({time.time()-t0:.1f}s)...")
        except Exception:
            continue

    print(f"[*] Complete. Train: {len(X_train)} | Val: {len(X_val)} | Test: {len(X_test)}")

    # Save benchmark sample cases for web UI
    samples_path = os.path.join(MODEL_DIR, "sample_cases.json")
    with open(samples_path, "w") as f:
        json.dump(sample_cases, f, indent=2)
    print(f"[*] Benchmark demo samples saved to: {samples_path}")

    return (
        np.array(X_train), np.array(y_train),
        np.array(X_val), np.array(y_val),
        np.array(X_test), np.array(y_test)
    )

def train_model():
    X_train, y_train, X_val, y_val, X_test, y_test = load_ptbxl_data(max_per_class=500)

    train_loader = DataLoader(ECGDataset(X_train, y_train), batch_size=64, shuffle=True)
    val_loader   = DataLoader(ECGDataset(X_val, y_val), batch_size=64, shuffle=False)
    test_loader  = DataLoader(ECGDataset(X_test, y_test), batch_size=64, shuffle=False)

    model = ECGResNet1D(in_channels=12, num_classes=len(SUPERCLASSES)).to(device)

    # Calculate class weights for imbalance
    pos_counts = y_train.sum(axis=0)
    neg_counts = len(y_train) - pos_counts
    pos_weights = torch.tensor(neg_counts / np.maximum(pos_counts, 1.0), dtype=torch.float32).to(device)
    pos_weights = torch.clamp(pos_weights, min=0.5, max=5.0)

    criterion = nn.BCEWithLogitsLoss(pos_weight=pos_weights)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-3)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=6)

    epochs = 6
    best_val_loss = float("inf")
    best_weights_path = os.path.join(MODEL_DIR, "ecg_resnet1d_ptbxl.pt")

    print("\n" + "=" * 70)
    print("Training 1D Residual CNN for 12-Lead ECG Classification")
    print("=" * 70)

    for epoch in range(1, epochs + 1):
        model.train()
        train_loss = 0.0
        for x_b, y_b in train_loader:
            x_b, y_b = x_b.to(device), y_b.to(device)
            optimizer.zero_grad()
            logits = model(x_b)
            loss = criterion(logits, y_b)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            optimizer.step()
            train_loss += loss.item() * len(x_b)
        train_loss /= len(X_train)

        # Validation
        model.eval()
        val_loss = 0.0
        val_preds, val_targets = [], []
        with torch.no_grad():
            for x_b, y_b in val_loader:
                x_b, y_b = x_b.to(device), y_b.to(device)
                logits = model(x_b)
                loss = criterion(logits, y_b)
                val_loss += loss.item() * len(x_b)
                probs = torch.sigmoid(logits).cpu().numpy()
                val_preds.append(probs)
                val_targets.append(y_b.cpu().numpy())
        val_loss /= len(X_val)
        val_preds = np.vstack(val_preds)
        val_targets = np.vstack(val_targets)

        try:
            val_auc = roc_auc_score(val_targets, val_preds, average='macro')
        except:
            val_auc = 0.5

        scheduler.step()
        print(f"Epoch {epoch:02d}/{epochs:02d} | Train Loss: {train_loss:.4f} | Val Loss: {val_loss:.4f} | Val Macro AUC: {val_auc:.4f}")

        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save(model.state_dict(), best_weights_path)

    # Load best weights for final evaluation on test set
    model.load_state_dict(torch.load(best_weights_path))
    model.eval()

    test_preds, test_targets = [], []
    with torch.no_grad():
        for x_b, y_b in test_loader:
            x_b, y_b = x_b.to(device), y_b.to(device)
            logits = model(x_b)
            probs = torch.sigmoid(logits).cpu().numpy()
            test_preds.append(probs)
            test_targets.append(y_b.cpu().numpy())

    test_preds = np.vstack(test_preds)
    test_targets = np.vstack(test_targets)
    binary_preds = (test_preds >= 0.5).astype(int)

    macro_auc = float(roc_auc_score(test_targets, test_preds, average='macro'))
    class_metrics = {}
    for i, sc in enumerate(SUPERCLASSES):
        class_auc = float(roc_auc_score(test_targets[:, i], test_preds[:, i]))
        class_f1  = float(f1_score(test_targets[:, i], binary_preds[:, i], zero_division=0))
        class_rec = float(recall_score(test_targets[:, i], binary_preds[:, i], zero_division=0))
        class_prec = float(precision_score(test_targets[:, i], binary_preds[:, i], zero_division=0))
        class_metrics[sc] = {
            "auc": round(class_auc, 4),
            "f1": round(class_f1, 4),
            "recall": round(class_rec, 4),
            "precision": round(class_prec, 4)
        }
        print(f"  Class [{sc:<4}] AUC: {class_auc:.4f} | F1: {class_f1:.4f} | Sensitivity: {class_rec:.4f} | Precision: {class_prec:.4f}")

    overall_acc = float(accuracy_score(test_targets, binary_preds))
    print("=" * 70)
    print(f"[*] Final Test Macro ROC-AUC: {macro_auc:.4f} | Subset Accuracy: {overall_acc:.4f}")
    print("=" * 70)

    # Save metrics JSON
    metrics = {
        "architecture": "ECG-ResNet1D (12-Lead Multi-Label)",
        "dataset": "PTB-XL (PhysioNet)",
        "test_macro_auc": round(macro_auc, 4),
        "overall_accuracy": round(overall_acc, 4),
        "classes": SUPERCLASSES,
        "class_descriptions": ECGResNet1D.CLASS_DESCRIPTIONS,
        "class_metrics": class_metrics,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    }
    with open(os.path.join(MODEL_DIR, "ecg_metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)

    # Export TorchScript for zero-dependency inference
    try:
        example_input = torch.randn(1, 12, 1000).to(device)
        traced_model = torch.jit.trace(model, example_input)
        ts_path = os.path.join(MODEL_DIR, "ecg_resnet1d_ptbxl.torchscript")
        traced_model.save(ts_path)
        print(f"[*] Traced TorchScript model exported to: {ts_path}")
    except Exception as e:
        print(f"[!] TorchScript export note: {e}")

    print("\nTraining complete! Models saved in backend/models/ecg/")

if __name__ == "__main__":
    train_model()
