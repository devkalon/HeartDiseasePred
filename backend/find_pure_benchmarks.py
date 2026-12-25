import os
import sys
import ast
import json
import torch
import numpy as np
import pandas as pd
import wfdb

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecg_model import ECGResNet1D
from ecg_preprocessor import butter_bandpass_filter, zscore_normalize

device = torch.device('cpu')
model = ECGResNet1D(in_channels=12, num_classes=7).to(device)
model_path = os.path.join(os.path.dirname(__file__), "models", "ecg", "model1_12lead_resnet.pt")
model.load_state_dict(torch.load(model_path, map_location=device))
model.eval()

CLASSES = ECGResNet1D.CLASSES_12LEAD
CLASS_MAP = {c: i for i, c in enumerate(CLASSES)}

ptbxl_path = os.path.join(os.path.dirname(__file__), "..", "Dataset", "ECG Dataset", "PTB-XL")
csv_path = os.path.join(ptbxl_path, 'ptbxl_database.csv')
scp_path = os.path.join(ptbxl_path, 'scp_statements.csv')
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

pure_benchmarks = {}

for target in ['NORM', 'MI', 'STTC', 'CD', 'HYP']:
    sub = df[(df.strat_fold == 10) & (df.superclasses.apply(lambda scs: scs == [target]))]
    if len(sub) == 0:
        sub = df[(df.strat_fold == 10) & (df.superclasses.apply(lambda scs: target in scs))]
    print(f"Candidate test records for {target}: {len(sub)}")
    for _, row in sub.head(15).iterrows():
        rec_path = os.path.join(ptbxl_path, row['filename_lr'])
        rec = wfdb.rdrecord(rec_path)
        sig = rec.p_signal.T.astype(np.float32)
        sig = butter_bandpass_filter(sig, 0.5, 40.0, 100.0)
        sig = zscore_normalize(sig)
        tensor = torch.tensor(sig, dtype=torch.float32).unsqueeze(0).to(device)
        with torch.no_grad():
            probs = torch.sigmoid(model(tensor))[0].numpy()
        pred_idx = int(np.argmax(probs))
        pred_cls = CLASSES[pred_idx]
        print(f"  Rec {row['filename_lr']}: Target={target}, Pred={pred_cls}, Prob={probs[CLASS_MAP[target]]:.4f}, MaxProb={probs[pred_idx]:.4f}")
        if target not in pure_benchmarks and (pred_cls == target or probs[CLASS_MAP[target]] >= 0.50):
            pure_benchmarks[target] = {
                "source": f"PTB-XL Test Record {row['filename_lr']}",
                "class": target,
                "title": ECGResNet1D.CLASS_DESCRIPTIONS_12LEAD[target],
                "signal": np.round(sig, 3).tolist()
            }
            print(f"  --> SELECTED for {target}!")
            break

# Also check Chapman for AFIB and ARRH
import glob
from scipy.io import loadmat
from scipy import signal as scipy_signal

chapman_path = os.path.join(os.path.dirname(__file__), "..", "Dataset", "ECG Dataset", "Chapman ECG")
hea_files = glob.glob(os.path.join(chapman_path, "*.hea"))

print(f"Total Chapman .hea files found: {len(hea_files)}")
for hea in hea_files:
    try:
        with open(hea, 'r') as f:
            txt = f.read()
        if '164889003' in txt or '164890007' in txt: # AFIB / AFlutter
            mat_path = hea.replace('.hea', '.mat')
            if os.path.exists(mat_path):
                mat = loadmat(mat_path)
                raw = mat['val'].astype(np.float32)
                if raw.shape[0] != 12: raw = raw.T
                sig = scipy_signal.resample(raw, 1000, axis=-1)
                sig = butter_bandpass_filter(sig, 0.5, 40.0, 100.0)
                sig = zscore_normalize(sig)
                tensor = torch.tensor(sig, dtype=torch.float32).unsqueeze(0).to(device)
                with torch.no_grad():
                    probs = torch.sigmoid(model(tensor))[0].numpy()
                pred_idx = int(np.argmax(probs))
                pred_cls = CLASSES[pred_idx]
                fname = os.path.basename(hea)
                print(f"  Chapman {fname}: AFIB prob={probs[CLASS_MAP['AFIB']]:.4f}, pred={pred_cls}")
                if "AFIB" not in pure_benchmarks and (pred_cls == "AFIB" or probs[CLASS_MAP["AFIB"]] >= 0.70):
                    pure_benchmarks["AFIB"] = {
                        "source": f"Chapman Database {fname}",
                        "class": "AFIB",
                        "title": ECGResNet1D.CLASS_DESCRIPTIONS_12LEAD["AFIB"],
                        "signal": np.round(sig, 3).tolist()
                    }
                    print("  --> SELECTED for AFIB!")
                    break
    except Exception as e:
        continue

print(f"\nTotal Selected Pure Benchmarks: {list(pure_benchmarks.keys())}")
if len(pure_benchmarks) >= 5:
    out_path = os.path.join(os.path.dirname(__file__), "models", "ecg", "sample_cases_12lead.json")
    with open(out_path, "w") as f:
        json.dump(pure_benchmarks, f, indent=2)
    print(f"Saved {len(pure_benchmarks)} verified benchmark cases to {out_path}")
