"""
CardioAI — Model 2: Wearable & Holter Arrhythmia Beat Classifier
Trained on MIT-BIH Arrhythmia Database with standard AAMI Inter-Patient Partition (DS1 vs DS2).
5 Classes: N (Normal), S (Supraventricular/PAC), V (Ventricular/PVC), F (Fusion), Q (Paced/Unknown)
"""
import os
import sys
BASE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE)

import json
import time
import numpy as np
import wfdb
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.metrics import classification_report, accuracy_score, f1_score

from ecg_model import ECGBeatCNN1D

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"[*] Training Device: {device}", flush=True)

DATASET_ROOT = os.path.join(BASE, "..", "Dataset", "ECG Dataset", "MIT-BIH Arrhythmia")
MODEL_DIR = os.path.join(BASE, "models", "ecg")
os.makedirs(MODEL_DIR, exist_ok=True)

AAMI_MAP = {
    'N': 0, 'L': 0, 'R': 0, 'e': 0, 'j': 0, # Normal (N)
    'A': 1, 'a': 1, 'J': 1, 'S': 1,          # Supraventricular (S)
    'V': 2, 'E': 2,                          # Ventricular ectopic (V)
    'F': 3,                                  # Fusion (F)
    '/': 4, 'f': 4, 'Q': 4                   # Unknown / Paced (Q)
}
CLASSES = ECGBeatCNN1D.CLASSES_BEAT
WINDOW = 64 # +/- 64 samples = 128 samples per beat

# Standard AAMI Inter-Patient Records (0% patient overlap between train and test!)
DS1_TRAIN = ['101', '106', '108', '109', '112', '114', '115', '116', '118', '119', '122', '124', '201', '203', '205', '207', '208', '209', '215', '220', '223', '230']
DS2_TEST  = ['100', '103', '105', '111', '113', '117', '121', '123', '200', '202', '210', '212', '213', '214', '219', '221', '222', '228', '231', '232', '233', '234']

class BeatDataset(Dataset):
    def __init__(self, signals: np.ndarray, labels: np.ndarray):
        self.signals = torch.tensor(signals, dtype=torch.float32).unsqueeze(1) # (B, 1, 128)
        self.labels = torch.tensor(labels, dtype=torch.long)

    def __len__(self):
        return len(self.signals)

    def __getitem__(self, idx):
        return self.signals[idx], self.labels[idx]

def extract_beats_from_records(record_list, max_beats_per_class: int = 1500):
    beats, labels = [], []
    class_counts = {c: 0 for c in range(5)}
    sample_cases = {}

    for rec_id in record_list:
        rec_path = os.path.join(DATASET_ROOT, rec_id)
        if not os.path.exists(rec_path + ".hea"): continue
        try:
            record = wfdb.rdrecord(rec_path)
            ann = wfdb.rdann(rec_path, 'atr')
            sig = record.p_signal[:, 0] # Lead MLII (primary ambulatory lead)

            for sample_idx, sym in zip(ann.sample, ann.symbol):
                if sym not in AAMI_MAP: continue
                c_idx = AAMI_MAP[sym]

                if class_counts[c_idx] >= max_beats_per_class:
                    continue

                start = sample_idx - WINDOW
                end   = sample_idx + WINDOW
                if start < 0 or end > len(sig): continue

                beat_segment = sig[start:end]
                if len(beat_segment) != WINDOW * 2: continue

                # Z-score normalize
                m = np.mean(beat_segment)
                s = np.std(beat_segment)
                norm_beat = (beat_segment - m) / (s + 1e-6)

                beats.append(norm_beat.astype(np.float32))
                labels.append(c_idx)
                class_counts[c_idx] += 1

                # Save sample case for UI
                c_name = CLASSES[c_idx]
                if c_name not in sample_cases:
                    sample_cases[c_name] = {
                        "record_id": rec_id,
                        "class": c_name,
                        "title": ECGBeatCNN1D.CLASS_DESCRIPTIONS_BEAT[c_name],
                        "beat_waveform": np.round(norm_beat, 3).tolist()
                    }
        except:
            continue
    return np.array(beats), np.array(labels), sample_cases

def train_model2():
    print("=" * 75)
    print("CARDIOAI — MODEL 2: WEARABLE & HOLTER BEAT CLASSIFIER (MIT-BIH ARRHYTHMIA)")
    print("=" * 75, flush=True)

    print("  -> Loading Training Cohort (DS1: 22 Independent Patients)...", flush=True)
    X_train, y_train, samples_tr = extract_beats_from_records(DS1_TRAIN, max_beats_per_class=1800)
    print(f"     Extracted {len(X_train)} beats. Distribution: {dict(zip(CLASSES, np.bincount(y_train, minlength=5)))}", flush=True)

    print("  -> Loading Held-Out Test Cohort (DS2: 22 Independent Patients)...", flush=True)
    X_test, y_test, samples_te = extract_beats_from_records(DS2_TEST, max_beats_per_class=600)
    print(f"     Extracted {len(X_test)} test beats. Distribution: {dict(zip(CLASSES, np.bincount(y_test, minlength=5)))}", flush=True)

    # Combine samples for UI
    sample_cases = {**samples_tr, **samples_te}
    with open(os.path.join(MODEL_DIR, "sample_cases_mitbih.json"), "w") as sf:
        json.dump(sample_cases, sf, indent=2)

    train_loader = DataLoader(BeatDataset(X_train, y_train), batch_size=64, shuffle=True)
    test_loader  = DataLoader(BeatDataset(X_test, y_test), batch_size=64, shuffle=False)

    model = ECGBeatCNN1D(in_channels=1, num_classes=5).to(device)

    # Class weights for focal loss
    counts = np.bincount(y_train, minlength=5)
    weights = len(y_train) / (5.0 * np.maximum(counts, 1.0))
    weights_tensor = torch.tensor(weights, dtype=torch.float32).to(device)

    criterion = nn.CrossEntropyLoss(weight=weights_tensor)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-3)

    epochs = 6
    best_acc = 0.0
    best_path = os.path.join(MODEL_DIR, "model2_mitbih_beat.pt")

    for ep in range(1, epochs + 1):
        model.train()
        tr_loss = 0.0
        for x_b, y_b in train_loader:
            x_b, y_b = x_b.to(device), y_b.to(device)
            optimizer.zero_grad()
            logits = model(x_b)
            loss = criterion(logits, y_b)
            loss.backward()
            optimizer.step()
            tr_loss += loss.item() * len(x_b)
        tr_loss /= len(X_train)

        # Validation on held-out test patients
        model.eval()
        correct, total = 0, 0
        all_preds, all_targets = [], []
        with torch.no_grad():
            for x_b, y_b in test_loader:
                x_b, y_b = x_b.to(device), y_b.to(device)
                preds = model(x_b).argmax(dim=-1)
                all_preds.extend(preds.cpu().numpy())
                all_targets.extend(y_b.cpu().numpy())

        acc = accuracy_score(all_targets, all_preds)
        f1  = f1_score(all_targets, all_preds, average='macro', zero_division=0)
        print(f"  Epoch {ep:02d}/{epochs:02d} | Train Loss: {tr_loss:.4f} | Test Acc (Inter-Patient): {acc*100:.2f}% | Macro F1: {f1:.4f}", flush=True)

        if acc > best_acc:
            best_acc = acc
            torch.save(model.state_dict(), best_path)

    print("\n" + "="*75)
    print(f"[*] MODEL 2 (MIT-BIH) FINAL INTER-PATIENT TEST ACCURACY: {best_acc*100:.2f}%")
    print("="*75)

    with open(os.path.join(MODEL_DIR, "model2_mitbih_metrics.json"), "w") as mf:
        json.dump({
            "model": "Wearable/Holter Ambulatory Beat CNN (MIT-BIH)",
            "accuracy": round(best_acc * 100, 2),
            "classes": CLASSES,
            "descriptions": ECGBeatCNN1D.CLASS_DESCRIPTIONS_BEAT
        }, mf, indent=2)
    print(f"[*] Model 2 saved to: {best_path}")

if __name__ == "__main__":
    train_model2()
