import io
import os
import re
import numpy as np
import pandas as pd
from scipy import signal as scipy_signal
from scipy.io import loadmat
import warnings

# Standard 12-lead names
STANDARD_LEADS = ["I", "II", "III", "aVR", "aVL", "aVF", "V1", "V2", "V3", "V4", "V5", "V6"]
LEAD_ALIAS_MAP = {
    "i": 0, "leadi": 0, "lead_i": 0, "lead1": 0, "l1": 0,
    "ii": 1, "leadii": 1, "lead_ii": 1, "lead2": 1, "l2": 1, "mlii": 1,
    "iii": 2, "leadiii": 2, "lead_iii": 2, "lead3": 2, "l3": 2,
    "avr": 3, "leadavr": 3, "lead_avr": 3,
    "avl": 4, "leadavl": 4, "lead_avl": 4,
    "avf": 5, "leadavf": 5, "lead_avf": 5,
    "v1": 6, "leadv1": 6, "lead_v1": 6,
    "v2": 7, "leadv2": 7, "lead_v2": 7,
    "v3": 8, "leadv3": 8, "lead_v3": 8,
    "v4": 9, "leadv4": 9, "lead_v4": 9,
    "v5": 10, "leadv5": 10, "lead_v5": 10,
    "v6": 11, "leadv6": 11, "lead_v6": 11,
}

TARGET_LENGTH = 1000  # 10 seconds at 100Hz
TARGET_FS = 100       # Target sampling rate in Hz

def butter_bandpass_filter(data: np.ndarray, lowcut: float = 0.5, highcut: float = 40.0, fs: float = 100.0, order: int = 2) -> np.ndarray:
    """Zero-phase Butterworth bandpass filter to eliminate baseline drift and high-freq noise."""
    try:
        nyq = 0.5 * fs
        low = max(lowcut / nyq, 0.001)
        high = min(highcut / nyq, 0.99)
        b, a = scipy_signal.butter(order, [low, high], btype='band')
        # Filter along time axis (axis=-1)
        return scipy_signal.filtfilt(b, a, data, axis=-1)
    except Exception:
        return data

def resample_signal(sig: np.ndarray, target_length: int = TARGET_LENGTH) -> np.ndarray:
    """Resample or interpolate signal along time axis to exactly target_length."""
    current_length = sig.shape[-1]
    if current_length == target_length:
        return sig
    return scipy_signal.resample(sig, target_length, axis=-1)

def standardize_leads(sig: np.ndarray, n_leads: int = 12) -> np.ndarray:
    """Ensure exactly 12 leads. If fewer leads (e.g. 2-lead MIT-BIH), estimate or pad."""
    if sig.ndim == 1:
        sig = sig.reshape(1, -1)
    leads, length = sig.shape
    if leads == n_leads:
        return sig
    if leads > n_leads:
        return sig[:n_leads, :]
    
    # If leads < 12, fill available leads and infer or duplicate limb/precordial leads safely
    padded = np.zeros((n_leads, length), dtype=np.float32)
    for i in range(leads):
        padded[i] = sig[i]
    # If standard Lead I and Lead II are available, compute Einthoven leads:
    # Lead III = II - I, aVR = -(I + II)/2, aVL = I - II/2, aVF = II - I/2
    if leads >= 2:
        lead_i = padded[0]
        lead_ii = padded[1]
        if leads <= 2:
            padded[2] = lead_ii - lead_i          # Lead III
            padded[3] = -(lead_i + lead_ii) / 2.0 # aVR
            padded[4] = lead_i - lead_ii / 2.0    # aVL
            padded[5] = lead_ii - lead_i / 2.0    # aVF
            # Synthesize precordial reference from average
            v_ref = (lead_i + lead_ii) / 2.0
            for v_idx in range(6, 12):
                padded[v_idx] = v_ref * (0.8 + 0.1 * (v_idx - 6))
    return padded

def zscore_normalize(sig: np.ndarray) -> np.ndarray:
    """Per-lead z-score standardization with epsilon guarding."""
    mean = np.mean(sig, axis=-1, keepdims=True)
    std = np.std(sig, axis=-1, keepdims=True)
    std = np.where(std < 1e-6, 1.0, std)
    return (sig - mean) / std

def parse_ecg_bytes(content: bytes, filename: str) -> np.ndarray:
    """
    Parse an ECG file from raw bytes into an array of shape (leads, time_steps).
    Supports CSV, MAT, and plain text formats.
    """
    if not content or len(content) == 0:
        raise ValueError("Uploaded ECG file is empty.")

    ext = os.path.splitext(filename)[1].lower()

    if ext == ".mat":
        # Matlab file (e.g. Chapman ECG)
        try:
            buffer = io.BytesIO(content)
            mat = loadmat(buffer)
        except Exception as exc:
            raise ValueError("Corrupted or invalid .mat ECG file.") from exc
        val_key = next((k for k in ['val', 'data', 'ECG', 'signal'] if k in mat), None)
        if val_key is None:
            # Take first non-dunder key
            keys = [k for k in mat.keys() if not k.startswith("__")]
            if not keys:
                raise ValueError("No valid numeric array found in .mat file")
            val_key = keys[0]
        raw = np.array(mat[val_key], dtype=np.float32)
        # Ensure shape (leads, samples)
        if raw.shape[0] > raw.shape[1] and raw.shape[1] <= 15:
            raw = raw.T
        return raw

    elif ext in [".csv", ".txt", ".tsv"]:
        sep = "," if ext == ".csv" else None
        buffer = io.StringIO(content.decode("utf-8", errors="ignore"))
        df = pd.read_csv(buffer, sep=sep)

        # If columns look like floating point numbers (headerless file), re-read with header=None
        try:
            float(df.columns[0])
            buffer.seek(0)
            df = pd.read_csv(buffer, sep=sep, header=None)
        except (ValueError, TypeError):
            pass

        # Check if column headers correspond to standard leads
        cols = [str(c).strip().lower() for c in df.columns]
        matched_indices = {}
        for idx, col in enumerate(cols):
            clean_col = re.sub(r'[^a-z0-9]', '', col)
            if clean_col in LEAD_ALIAS_MAP:
                target_lead = LEAD_ALIAS_MAP[clean_col]
                matched_indices[target_lead] = df.columns[idx]

        if len(matched_indices) >= 2:
            length = len(df)
            leads_arr = np.zeros((12, length), dtype=np.float32)
            for lead_idx, col_name in matched_indices.items():
                leads_arr[lead_idx] = pd.to_numeric(df[col_name], errors='coerce').fillna(0).values
            return leads_arr

        # Otherwise assume raw matrix without headers or numeric columns
        num_df = df.apply(pd.to_numeric, errors='coerce').dropna(how='all')
        if num_df.empty:
            raise ValueError("ECG file contains no valid numeric waveform data.")
        raw = num_df.fillna(0).values.astype(np.float32)
        if raw.size == 0 or not np.isfinite(raw).all():
            raise ValueError("ECG signal contains invalid or non-finite values.")
        if raw.shape[0] > raw.shape[1]:
            raw = raw.T  # (leads, time)
        return raw

    else:
        raise ValueError(f"Unsupported ECG file format '{ext}'. Please upload .csv, .mat, or .txt")

def preprocess_ecg_signal(raw_signal: np.ndarray, fs: float = 100.0) -> tuple[np.ndarray, dict]:
    """
    Standardize, resample, filter, and normalize raw signal to (12, 1000).
    Returns:
      tensor_ready: (12, 1000) float32 normalized
      display_dict: dict of lead_name -> list of float points (for chart rendering)
    """
    # 1. 12-lead standardization
    leads_12 = standardize_leads(raw_signal, n_leads=12)

    # 2. Resample to standard length (1000 points = 10s at 100Hz)
    resampled = resample_signal(leads_12, target_length=TARGET_LENGTH)

    # 3. Butterworth bandpass filter
    filtered = butter_bandpass_filter(resampled, lowcut=0.5, highcut=40.0, fs=fs, order=2)

    # 4. Standardize for deep learning
    normalized = zscore_normalize(filtered)

    # 5. Extract visualization points (sampled down to 250 points per lead for ultra-smooth UI render)
    display_step = 4
    display_dict = {}
    for i, name in enumerate(STANDARD_LEADS):
        lead_pts = np.round(filtered[i, ::display_step], 3).tolist()
        display_dict[name] = lead_pts

    return normalized.astype(np.float32), display_dict
