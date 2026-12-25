"""
CardioAI Automated Model Validation Test Suite
Tests loading, tensor shapes, preprocessing pipelines, and inference
for all three production AI engines:
1. 11-Parameter Clinical Stacking Ensemble
2. Model 1: 12-Lead Hospital ResNet-1D (PTB-XL + Chapman + PTB Diagnostic)
3. Model 2: Wearable/Holter Beat CNN (MIT-BIH Arrhythmia Database)
"""

import os
import sys
import numpy as np
import torch
import joblib

# Ensure backend root is on Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from ecg_model import ECGResNet1D, ECGBeatCNN1D
from ecg_preprocessor import parse_ecg_bytes, preprocess_ecg_signal, STANDARD_LEADS
from ecg_inference import ECGDualInferenceService

def test_clinical_stacking_ensemble():
    print("\n==========================================")
    print("TEST 1: Clinical 11-Parameter Stacking Ensemble")
    print("==========================================")
    models_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")
    model_path = os.path.join(models_dir, "stacking_ensemble.pkl")
    scaler_path = os.path.join(models_dir, "scaler.pkl")

    assert os.path.exists(model_path), f"Stacking model not found at {model_path}"
    assert os.path.exists(scaler_path), f"Scaler not found at {scaler_path}"

    model = joblib.load(model_path)
    scaler = joblib.load(scaler_path)
    print("  [✓] Loaded model and scaler successfully.")

    # 11 features: age, sex, chest pain type, resting bp s, cholesterol, fasting blood sugar, resting ecg, max heart rate, exercise angina, oldpeak, ST slope
    low_risk_sample = np.array([[38, 0, 1, 115, 180, 0, 0, 168, 0, 0.0, 1]], dtype=np.float32)
    high_risk_sample = np.array([[67, 1, 4, 165, 295, 1, 2, 108, 1, 3.2, 3]], dtype=np.float32)

    # Low risk prediction
    low_scaled = scaler.transform(low_risk_sample)
    low_prob = float(model.predict_proba(low_scaled)[0, 1])
    low_pred = int(model.predict(low_scaled)[0])

    print(f"  [✓] Low-risk vector test: class={low_pred}, prob={low_prob:.4f}")
    assert 0.0 <= low_prob <= 1.0, f"Invalid probability {low_prob}"
    assert low_pred == 0, f"Expected 0 for healthy sample, got {low_pred}"

    # High risk prediction
    high_scaled = scaler.transform(high_risk_sample)
    high_prob = float(model.predict_proba(high_scaled)[0, 1])
    high_pred = int(model.predict(high_scaled)[0])

    print(f"  [✓] High-risk vector test: class={high_pred}, prob={high_prob:.4f}")
    assert 0.0 <= high_prob <= 1.0, f"Invalid probability {high_prob}"
    assert high_pred == 1, f"Expected 1 for ischemic sample, got {high_pred}"
    assert high_prob > low_prob, "High-risk probability must exceed low-risk probability"

    print("  --> Clinical Stacking Ensemble: PASSED ALL CHECKS.")


def test_model1_12lead_resnet():
    print("\n==========================================")
    print("TEST 2: Model 1 — 12-Lead Multi-Dataset Hospital ResNet")
    print("==========================================")
    checkpoint_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models", "ecg", "model1_12lead_resnet.pt")
    assert os.path.exists(checkpoint_path), f"Checkpoint not found at {checkpoint_path}"

    state_dict = torch.load(checkpoint_path, map_location="cpu", weights_only=False)
    print("  [✓] Loaded Model 1 checkpoint.")

    num_classes = state_dict['classifier.weight'].shape[0]
    model = ECGResNet1D(in_channels=12, num_classes=num_classes)
    model.load_state_dict(state_dict)
    model.eval()
    print(f"  [✓] Initialized ECGResNet1D with {num_classes} classes and loaded weights.")

    # Test synthetic 12-lead signal tensor (batch=2, leads=12, length=1000)
    test_tensor = torch.randn(2, 12, 1000)
    with torch.no_grad():
        logits = model(test_tensor)
        probs = torch.sigmoid(logits).numpy()

    assert probs.shape == (2, num_classes), f"Unexpected shape {probs.shape}"
    assert np.all(probs >= 0.0) and np.all(probs <= 1.0), "Probabilities out of [0, 1] range"
    print(f"  [✓] Multi-label output tensor shape: {probs.shape}")
    classes = ECGResNet1D.CLASSES_12LEAD
    for i, cls in enumerate(classes):
        print(f"      - {cls}: {probs[0, i]:.4f}")

    print("  --> Model 1 (12-Lead ResNet-1D): PASSED ALL CHECKS.")


def test_model2_mitbih_beat():
    print("\n==========================================")
    print("TEST 3: Model 2 — Wearable/Holter Ambulatory Beat CNN")
    print("==========================================")
    checkpoint_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models", "ecg", "model2_mitbih_beat.pt")
    assert os.path.exists(checkpoint_path), f"Checkpoint not found at {checkpoint_path}"

    state_dict = torch.load(checkpoint_path, map_location="cpu", weights_only=False)
    print("  [✓] Loaded Model 2 checkpoint.")

    num_classes = state_dict['classifier.3.weight'].shape[0] if 'classifier.3.weight' in state_dict else 5
    model = ECGBeatCNN1D(in_channels=1, num_classes=num_classes)
    model.load_state_dict(state_dict)
    model.eval()
    print(f"  [✓] Initialized ECGBeatCNN1D with {num_classes} classes and loaded weights.")

    # Test synthetic single-beat tensor (batch=3, leads=1, length=130)
    test_tensor = torch.randn(3, 1, 130)
    with torch.no_grad():
        logits = model(test_tensor)
        probs = torch.softmax(logits, dim=-1).numpy()

    assert probs.shape == (3, num_classes), f"Unexpected shape {probs.shape}"
    sums = np.sum(probs, axis=-1)
    assert np.allclose(sums, 1.0, atol=1e-5), f"Softmax probabilities do not sum to 1: {sums}"
    print(f"  [✓] Beat classification output tensor shape: {probs.shape}")
    classes = ECGBeatCNN1D.CLASSES_BEAT
    for i, cls in enumerate(classes):
        print(f"      - {cls}: {probs[0, i]:.4f}")

    print("  --> Model 2 (Ambulatory Beat CNN): PASSED ALL CHECKS.")


def test_ecg_preprocessor():
    print("\n==========================================")
    print("TEST 4: ECG Preprocessing Pipeline")
    print("==========================================")

    # 1. Test CSV format string parsing
    csv_raw = "lead_I,lead_II,lead_III,aVR,aVL,aVF,V1,V2,V3,V4,V5,V6\n"
    for t in range(500):
        vals = [f"{np.sin(2*np.pi*1.0*t/100.0 + i*0.2):.4f}" for i in range(12)]
        csv_raw += ",".join(vals) + "\n"

    parsed = parse_ecg_bytes(csv_raw.encode("utf-8"), "test.csv")
    processed, display_dict = preprocess_ecg_signal(parsed, 100)
    assert processed.shape == (12, 1000), f"Expected (12, 1000), got {processed.shape}"
    assert len(display_dict) == 12, f"Expected 12 display leads, got {len(display_dict)}"
    print(f"  [✓] CSV preprocessor resampled and filtered shape: {processed.shape}")
    print(f"  [✓] Display dict generated {len(display_dict)} leads for frontend rendering.")

    # 2. Test raw signal array parsing
    raw_array = np.random.randn(12, 800)
    processed_array, _ = preprocess_ecg_signal(raw_array, 250)
    assert processed_array.shape == (12, 1000), f"Expected (12, 1000), got {processed_array.shape}"
    print(f"  [✓] Raw array preprocessor resampled shape: {processed_array.shape}")

    print("  --> ECG Preprocessor: PASSED ALL CHECKS.")


def test_dual_inference_service():
    print("\n==========================================")
    print("TEST 5: ECG Dual Inference Service Integration")
    print("==========================================")
    service = ECGDualInferenceService()

    # 1. Run 12-lead inference on synthetic 12-lead signal
    sig = np.random.randn(12, 1000)
    res12 = service.predict_12lead(sig, is_raw_signal=True)
    assert "primary_diagnosis" in res12, "Missing primary_diagnosis"
    assert "probabilities" in res12, "Missing probabilities dict"
    assert len(res12["probabilities"]) == 7, f"Expected 7 classes, got {len(res12['probabilities'])}"
    print(f"  [✓] 12-Lead service inference output: {res12['primary_diagnosis']} ({res12['confidence']:.1f}% confidence)")

    # 2. Run beat inference
    beat_sig = np.random.randn(130).tolist()
    res_beat = service.predict_beat(beat_sig)
    assert "primary_diagnosis" in res_beat, "Missing primary_diagnosis"
    assert "probabilities" in res_beat, "Missing probabilities"
    assert len(res_beat["probabilities"]) == 5, f"Expected 5 beat classes, got {len(res_beat['probabilities'])}"
    print(f"  [✓] Beat service inference output: {res_beat['primary_diagnosis']} ({res_beat['confidence']:.1f}% confidence)")

    print("  --> ECG Dual Inference Service: PASSED ALL CHECKS.")


if __name__ == "__main__":
    print("==================================================")
    print("STARTING CARDIOAI DEEP LEARNING MODEL TEST SUITE")
    print("==================================================")
    test_clinical_stacking_ensemble()
    test_model1_12lead_resnet()
    test_model2_mitbih_beat()
    test_ecg_preprocessor()
    test_dual_inference_service()
    print("\n==================================================")
    print("ALL 5 MODEL AUDIT TESTS PASSED SUCCESSFULLY! (100%)")
    print("==================================================")
