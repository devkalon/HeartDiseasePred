import os
import json
import torch
import numpy as np
from typing import Optional, Dict, Any

from ecg_model import ECGResNet1D, ECGBeatCNN1D
from ecg_preprocessor import parse_ecg_bytes, preprocess_ecg_signal, STANDARD_LEADS

BASE = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE, "models", "ecg")

MODEL1_WEIGHTS = os.path.join(MODEL_DIR, "model1_12lead_resnet.pt")
MODEL1_FALLBACK = os.path.join(MODEL_DIR, "ecg_resnet1d_ptbxl.pt")
MODEL1_METRICS = os.path.join(MODEL_DIR, "model1_12lead_metrics.json")
MODEL1_SAMPLES = os.path.join(MODEL_DIR, "sample_cases_12lead.json")
MODEL1_SAMPLES_FALLBACK = os.path.join(MODEL_DIR, "sample_cases.json")

MODEL2_WEIGHTS = os.path.join(MODEL_DIR, "model2_mitbih_beat.pt")
MODEL2_METRICS = os.path.join(MODEL_DIR, "model2_mitbih_metrics.json")
MODEL2_SAMPLES = os.path.join(MODEL_DIR, "sample_cases_mitbih.json")

class ECGDualInferenceService:
    def __init__(self):
        self.device = torch.device("cpu")
        self.model1 = None # 12-lead ResNet
        self.model2 = None # Wearable/Holter Beat CNN
        self.model1_classes = ECGResNet1D.CLASSES_12LEAD
        self.model1_descriptions = ECGResNet1D.CLASS_DESCRIPTIONS_12LEAD
        self.model2_classes = ECGBeatCNN1D.CLASSES_BEAT
        self.model2_descriptions = ECGBeatCNN1D.CLASS_DESCRIPTIONS_BEAT

        self.samples_12lead = {}
        self.samples_holter = {}
        self.metrics_12lead = {}
        self.metrics_holter = {}
        self._load()

    def _load(self):
        # Load Model 1 (12-Lead Multi-Dataset ResNet)
        m1_path = MODEL1_WEIGHTS if os.path.exists(MODEL1_WEIGHTS) else MODEL1_FALLBACK
        if os.path.exists(m1_path):
            try:
                # Detect num_classes from checkpoint
                state_dict = torch.load(m1_path, map_location=self.device)
                num_classes = state_dict['classifier.weight'].shape[0]
                self.model1 = ECGResNet1D(in_channels=12, num_classes=num_classes)
                self.model1.load_state_dict(state_dict)
                self.model1.eval()
                if num_classes == 5:
                    self.model1_classes = ["NORM", "MI", "STTC", "CD", "HYP"]
                else:
                    self.model1_classes = ECGResNet1D.CLASSES_12LEAD
            except Exception as e:
                print(f"[!] Error loading Model 1 (12-lead): {e}")

        # Load Model 2 (MIT-BIH Wearable Beat CNN)
        if os.path.exists(MODEL2_WEIGHTS):
            try:
                self.model2 = ECGBeatCNN1D(in_channels=1, num_classes=len(self.model2_classes))
                self.model2.load_state_dict(torch.load(MODEL2_WEIGHTS, map_location=self.device))
                self.model2.eval()
            except Exception as e:
                print(f"[!] Error loading Model 2 (MIT-BIH): {e}")

        # Load Samples
        s1_path = MODEL1_SAMPLES if os.path.exists(MODEL1_SAMPLES) else MODEL1_SAMPLES_FALLBACK
        if os.path.exists(s1_path):
            try:
                with open(s1_path) as f: self.samples_12lead = json.load(f)
            except: pass

        if os.path.exists(MODEL2_SAMPLES):
            try:
                with open(MODEL2_SAMPLES) as f: self.samples_holter = json.load(f)
            except: pass

        # Load Metrics
        if os.path.exists(MODEL1_METRICS):
            try:
                with open(MODEL1_METRICS) as f: self.metrics_12lead = json.load(f)
            except: pass

        if os.path.exists(MODEL2_METRICS):
            try:
                with open(MODEL2_METRICS) as f: self.metrics_holter = json.load(f)
            except: pass

    # -------------------------------------------------------------
    # MODEL 1: 12-LEAD CLINICAL & RHYTHM PREDICTION
    # -------------------------------------------------------------
    def predict_12lead(self, content_or_signal, filename: str = "ECG-File", is_raw_signal: bool = False) -> Dict[str, Any]:
        if not self.model1:
            raise RuntimeError("Model 1 (12-lead ResNet) is not loaded.")

        if is_raw_signal:
            raw_arr = np.array(content_or_signal, dtype=np.float32)
        else:
            raw_arr = parse_ecg_bytes(content_or_signal, filename)

        if raw_arr.size == 0 or not np.isfinite(raw_arr).all():
            raise ValueError("ECG signal is empty or contains non-finite values.")

        norm_tensor, display_leads = preprocess_ecg_signal(raw_arr)

        inp = torch.tensor(norm_tensor, dtype=torch.float32).unsqueeze(0).to(self.device)
        with torch.no_grad():
            logits = self.model1(inp)
            probs = torch.sigmoid(logits)[0].cpu().numpy()

        if not np.isfinite(probs).all() or np.any(probs < 0.0) or np.any(probs > 1.0):
            raise RuntimeError("ECG model produced invalid probability outputs.")

        prob_dict = {cls_name: round(float(probs[i]), 4) for i, cls_name in enumerate(self.model1_classes)}

        # Risk tiering
        pathology = [c for c in self.model1_classes if c != "NORM"]
        max_path = max(pathology, key=lambda c: prob_dict[c])
        max_prob = prob_dict[max_path]
        norm_prob = prob_dict["NORM"]

        if max_prob >= 0.65 or prob_dict.get("MI", 0) >= 0.50 or prob_dict.get("AFIB", 0) >= 0.65:
            risk = "critical" if prob_dict.get("MI", 0) >= 0.50 else "high"
            primary = max_path
            abnormal = True
        elif max_prob >= 0.40:
            risk = "medium"
            primary = max_path
            abnormal = True
        elif norm_prob >= 0.50:
            risk = "low"
            primary = "NORM"
            abnormal = False
        else:
            risk = "medium"
            primary = max_path
            abnormal = True

        findings = []
        for c in self.model1_classes:
            if prob_dict[c] >= 0.35:
                findings.append({
                    "class": c,
                    "description": self.model1_descriptions.get(c, c),
                    "confidence": round(prob_dict[c] * 100, 1)
                })

        return {
            "modality": "12lead",
            "warning": "Research only. Low hypertrophy recall on internal evaluation.",
            "source": filename,
            "primary_diagnosis": primary,
            "diagnosis_title": self.model1_descriptions.get(primary, primary),
            "is_abnormal": abnormal,
            "risk_level": risk,
            "confidence": round(float(probs[self.model1_classes.index(primary)]) * 100, 1),
            "probabilities": prob_dict,
            "findings": findings,
            "clinical_recommendation": self._get_recommendation_12lead(primary, risk),
            "leads": display_leads,
            "model_used": "CardioAI 12-Lead Multi-Dataset ResNet (PTB-XL + Chapman + PTB Diagnostic)"
        }

    # -------------------------------------------------------------
    # MODEL 2: WEARABLE & HOLTER SINGLE-BEAT PREDICTION
    # -------------------------------------------------------------
    def predict_beat(self, beat_waveform: list[float], source_name: str = "Ambulatory Lead") -> Dict[str, Any]:
        if not self.model2:
            raise RuntimeError("Model 2 (Wearable Beat Classifier) is not loaded.")

        arr = np.array(beat_waveform, dtype=np.float32)
        if arr.size == 0 or not np.isfinite(arr).all():
            raise ValueError("Heartbeat waveform is empty or contains non-finite values.")
        if len(arr) != 128:
            # Resample to 128
            from scipy import signal as scipy_signal
            arr = scipy_signal.resample(arr, 128)

        # Normalize
        m = np.mean(arr)
        s = np.std(arr)
        norm_arr = (arr - m) / (s + 1e-6)

        inp = torch.tensor(norm_arr, dtype=torch.float32).view(1, 1, 128).to(self.device)
        with torch.no_grad():
            logits = self.model2(inp)
            probs = torch.softmax(logits, dim=-1)[0].cpu().numpy()

        prob_dict = {c: round(float(probs[i]), 4) for i, c in enumerate(self.model2_classes)}
        primary_idx = int(np.argmax(probs))
        primary = self.model2_classes[primary_idx]
        conf = round(float(probs[primary_idx]) * 100, 1)

        is_abnormal = (primary != "N")
        risk = "high" if primary in ["V", "F"] else ("medium" if primary in ["S", "Q"] else "low")

        return {
            "modality": "holter",
            "source": source_name,
            "primary_diagnosis": primary,
            "diagnosis_title": self.model2_descriptions.get(primary, primary),
            "is_abnormal": is_abnormal,
            "risk_level": risk,
            "confidence": conf,
            "probabilities": prob_dict,
            "beat_points": np.round(norm_arr, 3).tolist(),
            "clinical_recommendation": self._get_recommendation_beat(primary, risk),
            "model_used": "CardioAI Ambulatory Holter CNN (MIT-BIH AAMI Inter-Patient Verified)"
        }

    def _get_recommendation_12lead(self, diag: str, risk: str) -> str:
        if diag == "MI":
            return "CRITICAL: Urgent acute coronary syndrome or myocardial infarction suspected. Initiate stat 12-lead confirmatory serial workup and immediate cardiology consult."
        elif diag == "AFIB":
            return "HIGH RISK: Atrial Fibrillation or Flutter identified. Assess stroke risk (CHA2DS2-VASc score) and evaluate rate/rhythm control."
        elif diag == "CD":
            return "ALERT: Significant conduction defect (LBBB/RBBB). Clinical correlation advised; assess new-onset vs prior ECG."
        elif diag == "STTC":
            return "EVALUATE: ST-T segment changes present (ischemic injury or electrolyte imbalance). Recommend serial ECGs."
        elif diag == "HYP":
            return "MONITOR: Ventricular or atrial chamber hypertrophy patterns detected. Recommend echocardiography."
        return "NORMAL: Standard regular sinus rhythm with normal intervals and wave amplitudes."

    def _get_recommendation_beat(self, beat_type: str, risk: str) -> str:
        if beat_type == "V":
            return "VENTRICULAR ECTOPY: Premature Ventricular Contraction (PVC) identified. Assess frequency and coupling interval."
        elif beat_type == "S":
            return "SUPRAVENTRICULAR ECTOPY: Premature Atrial Contraction (PAC) identified. Typically benign; correlate with palpitations."
        elif beat_type == "F":
            return "FUSION BEAT: Mixed ventricular and supraventricular depolarization detected."
        return "NORMAL CARDIAC BEAT: Standard narrow-complex sinus depolarization cycle."

    @property
    def metrics(self) -> Dict[str, Any]:
        return {
            "model1_12lead": self.metrics_12lead,
            "model2_mitbih": self.metrics_holter
        }

service = ECGDualInferenceService()
