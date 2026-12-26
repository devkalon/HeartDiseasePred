"""
CardioAI Master End-to-End Test Suite & Verification Runner
Executes comprehensive automated verification across all 19 phases:
- Model Loading & Integrity
- Clinical Stacking Ensemble Inference (11 parameters)
- Model 1: 12-Lead Multi-Dataset ResNet-1D (7 classes)
- Model 2: Wearable/Holter Ambulatory Beat CNN (5 AAMI classes)
- Signal Preprocessing & Filtering Pipeline
- Benchmark Diagnostic Verification
- Backend FastAPI REST Endpoint Logic
"""

import os
import sys
import time
import json
import numpy as np
import torch
import joblib

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ["ML_API_KEY"] = "cardioai-master-key-2026"
os.environ["LOKY_MAX_CPU_COUNT"] = "1"

from ecg_model import ECGResNet1D, ECGBeatCNN1D
from ecg_preprocessor import parse_ecg_bytes, preprocess_ecg_signal
from ecg_inference import ECGDualInferenceService
from main import (
    health, list_models, predict_clinical, predict_ecg_signal,
    predict_ecg_beat, predict_ecg_file, get_ecg_samples, get_ecg_metrics,
    ClinicalPredictionRequest, ECGSignalPredictionRequest, ECGBeatPredictionRequest,
    MODELS, METRICS
)
import asyncio
import io
from fastapi import UploadFile

def run_master_test_suite():
    print("=" * 70)
    print("CARDIOAI MASTER TEST SUITE: FULL SYSTEM VERIFICATION")
    print(f"Timestamp: {time.strftime('%Y-%m-%d %H:%M:%S UTC', time.gmtime())}")
    print("=" * 70)

    total_tests = 0
    passed_tests = 0
    start_time = time.time()

    # SECTION 1: MODELS & WEIGHT INTEGRITY
    print("\n--- SECTION 1: AI MODEL ARTIFACTS & TENSOR SHAPES ---")

    # Test 1.1: Clinical Stacking
    total_tests += 1
    t0 = time.time()
    try:
        base = os.path.dirname(os.path.abspath(__file__))
        scaler = joblib.load(os.path.join(base, "models", "scaler.pkl"))
        stacking = joblib.load(os.path.join(base, "models", "stacking_ensemble.pkl"))
        MODELS["scaler"] = scaler
        MODELS["stacking"] = stacking
        MODELS["rf"] = joblib.load(os.path.join(base, "models", "random_forest.pkl"))
        MODELS["xgb"] = joblib.load(os.path.join(base, "models", "xgboost.pkl"))
        MODELS["lgbm"] = joblib.load(os.path.join(base, "models", "lightgbm.pkl"))

        metrics_file = os.path.join(base, "models", "metrics.json")
        if os.path.exists(metrics_file):
            with open(metrics_file) as f: METRICS.update(json.load(f))

        # Test prediction (13 UCI features: age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal)
        imputer = joblib.load(os.path.join(base, "models", "imputer.pkl"))
        MODELS["imputer"] = imputer
        MODELS["lr"] = joblib.load(os.path.join(base, "models", "logistic_regression.pkl"))
        low_x = np.array([[35, 0, 1, 115, 175, 0, 0, 165, 0, 0.0, 1, 0, 2]], dtype=np.float32)
        low_p = float(stacking.predict_proba(scaler.transform(imputer.transform(low_x)))[0, 1])
        high_x = np.array([[68, 1, 4, 170, 290, 1, 2, 105, 1, 3.4, 3, 3, 3]], dtype=np.float32)
        high_p = float(stacking.predict_proba(scaler.transform(imputer.transform(high_x)))[0, 1])
        assert low_p < 0.35, f"Expected low probability, got {low_p}"
        assert high_p > 0.65, f"Expected high probability, got {high_p}"
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 1.1 Clinical Stacking Ensemble: Low-Risk={low_p:.4f}, High-Risk={high_p:.4f} ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 1.1 Clinical Stacking: {e}")

    # Test 1.2: Model 1 12-Lead ResNet
    total_tests += 1
    t0 = time.time()
    try:
        m1_path = os.path.join(base, "models", "ecg", "model1_12lead_resnet.pt")
        ckpt = torch.load(m1_path, map_location="cpu", weights_only=False)
        m1 = ECGResNet1D(in_channels=12, num_classes=7)
        m1.load_state_dict(ckpt)
        m1.eval()
        dummy_12 = torch.randn(1, 12, 1000)
        with torch.no_grad():
            out_logits = m1(dummy_12)
            out_probs = torch.sigmoid(out_logits)[0].numpy()
        assert out_probs.shape == (7,), f"Expected shape (7,), got {out_probs.shape}"
        assert np.all(out_probs >= 0.0) and np.all(out_probs <= 1.0)
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 1.2 Model 1 (12-Lead ResNet-1D): Weights loaded, output shape=(7,) ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 1.2 Model 1: {e}")

    # Test 1.3: Model 2 Ambulatory Beat CNN
    total_tests += 1
    t0 = time.time()
    try:
        m2_path = os.path.join(base, "models", "ecg", "model2_mitbih_beat.pt")
        ckpt2 = torch.load(m2_path, map_location="cpu", weights_only=False)
        m2 = ECGBeatCNN1D(in_channels=1, num_classes=5)
        m2.load_state_dict(ckpt2)
        m2.eval()
        dummy_beat = torch.randn(1, 1, 128)
        with torch.no_grad():
            out_probs2 = torch.softmax(m2(dummy_beat), dim=-1)[0].numpy()
        assert out_probs2.shape == (5,), f"Expected shape (5,), got {out_probs2.shape}"
        assert np.isclose(np.sum(out_probs2), 1.0, atol=1e-5)
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 1.3 Model 2 (Ambulatory Beat CNN): Weights loaded, output shape=(5,) sum={np.sum(out_probs2):.4f} ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 1.3 Model 2: {e}")

    # SECTION 2: SIGNAL PREPROCESSING PIPELINE
    print("\n--- SECTION 2: SIGNAL PREPROCESSING PIPELINES ---")

    # Test 2.1: CSV Parsing & Filtering
    total_tests += 1
    t0 = time.time()
    try:
        csv_sample = "lead_I,lead_II,lead_III,aVR,aVL,aVF,V1,V2,V3,V4,V5,V6\n"
        for i in range(400):
            vals = [f"{np.sin(2*np.pi*1.2*i/100.0 + k*0.1):.3f}" for k in range(12)]
            csv_sample += ",".join(vals) + "\n"
        parsed = parse_ecg_bytes(csv_sample.encode("utf-8"), "test.csv")
        proc_arr, display = preprocess_ecg_signal(parsed, fs=100.0)
        assert proc_arr.shape == (12, 1000), f"Expected (12, 1000), got {proc_arr.shape}"
        assert len(display) == 12, f"Expected 12 display leads, got {len(display)}"
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 2.1 ECG Preprocessor: Ingested CSV, resampled to (12, 1000) ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 2.1 Preprocessor: {e}")

    # SECTION 3: INFERENCE SERVICE & BENCHMARKS
    print("\n--- SECTION 3: INFERENCE SERVICE & MULTI-DATASET BENCHMARKS ---")
    svc = ECGDualInferenceService()

    # Test 3.1: 12-Lead Benchmark Cases
    total_tests += 1
    t0 = time.time()
    try:
        sample_path = os.path.join(base, "models", "ecg", "sample_cases_12lead.json")
        with open(sample_path) as f:
            cases12 = json.load(f)
        assert len(cases12) >= 5, f"Expected >= 5 benchmark cases, got {len(cases12)}"
        verified_cases = 0
        for target, data in cases12.items():
            res = svc.predict_12lead(data["signal"], filename=f"Test-{target}", is_raw_signal=True)
            assert "primary_diagnosis" in res
            assert "probabilities" in res
            verified_cases += 1
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 3.1 12-Lead Benchmarks: Evaluated {verified_cases} clinical cases across PTB-XL/Chapman ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 3.1 12-Lead Benchmarks: {e}")

    # Test 3.2: MIT-BIH Beat Benchmarks
    total_tests += 1
    t0 = time.time()
    try:
        mit_path = os.path.join(base, "models", "ecg", "sample_cases_mitbih.json")
        with open(mit_path) as f:
            cases_beat = json.load(f)
        assert len(cases_beat) == 5, f"Expected 5 beat classes, got {len(cases_beat)}"
        for target, data in cases_beat.items():
            res_b = svc.predict_beat(data["beat_waveform"], source_name=f"MIT-{target}")
            assert "primary_diagnosis" in res_b
            assert len(res_b["probabilities"]) == 5
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 3.2 MIT-BIH Beat Benchmarks: Evaluated all 5 AAMI categories (N, S, V, F, Q) ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 3.2 MIT-BIH Beat Benchmarks: {e}")

    # SECTION 4: FASTAPI REST ENDPOINTS
    print("\n--- SECTION 4: FASTAPI BACKEND REST ROUTE TESTS ---")

    # Test 4.1: Health
    total_tests += 1
    t0 = time.time()
    try:
        h = health()
        assert h["status"] == "ok" and h["models_loaded"] is True
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.1 GET /health: status={h['status']}, models_loaded={h['models_loaded']} ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.1 Health: {e}")

    # Test 4.2: Models
    total_tests += 1
    t0 = time.time()
    try:
        m_info = list_models()
        assert "clinical" in m_info and "ecg_unified" in m_info
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.2 GET /api/v1/models: reported clinical and unified model specs ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.2 Models: {e}")

    # Test 4.3: Tabular Predict
    total_tests += 1
    t0 = time.time()
    try:
        req = ClinicalPredictionRequest(
            age=55, sex=1, chest_pain_type=2, resting_bp=135, cholesterol=220,
            fasting_blood_sugar=0, resting_ecg=0, max_heart_rate=150,
            exercise_angina=0, oldpeak=0.5, st_slope=1, ca=0, thal=2, model_type="stacking"
        )
        p = predict_clinical(req)
        assert hasattr(p, "risk_probability")
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.3 POST /api/v1/predict: disease={p.has_disease}, risk_prob={p.risk_probability:.4f} ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.3 Clinical Predict: {e}")

    # Test 4.4: ECG Signal Predict
    total_tests += 1
    t0 = time.time()
    try:
        synth_12 = np.random.randn(12, 1000).tolist()
        s_req = ECGSignalPredictionRequest(signal=synth_12, source_name="Automated Test")
        res_sig = predict_ecg_signal(s_req)
        assert "primary_diagnosis" in res_sig
        assert len(res_sig["probabilities"]) == 7
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.4 POST /api/v1/predict/ecg/signal: primary={res_sig['primary_diagnosis']}, conf={res_sig['confidence']:.1f}% ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.4 ECG Signal Predict: {e}")

    # Test 4.5: ECG Beat Predict
    total_tests += 1
    t0 = time.time()
    try:
        synth_b = np.random.randn(130).tolist()
        b_req = ECGBeatPredictionRequest(beat_waveform=synth_b, source_name="Wearable Patch")
        res_b = predict_ecg_beat(b_req)
        assert "primary_diagnosis" in res_b
        assert len(res_b["probabilities"]) == 5
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.5 POST /api/v1/predict/ecg/beat: predicted={res_b['primary_diagnosis']} ({res_b['diagnosis_title']}) ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.5 Beat Predict: {e}")

    # Test 4.6: Samples
    total_tests += 1
    t0 = time.time()
    try:
        samp = get_ecg_samples()
        assert "samples_12lead" in samp and "samples_holter" in samp
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.6 GET /api/v1/ecg/samples: retrieved {len(samp['samples_12lead'])} 12-lead & {len(samp['samples_holter'])} beat cases ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.6 Samples: {e}")

    # Test 4.7: Metrics
    total_tests += 1
    t0 = time.time()
    try:
        met = get_ecg_metrics()
        assert "model1_12lead" in met and "model2_mitbih" in met
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.7 GET /api/v1/ecg/metrics: Model 1 Macro AUC={met['model1_12lead'].get('macro_auc')}, Model 2 Acc={met['model2_mitbih'].get('accuracy')}% ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.7 Metrics: {e}")

    # Test 4.8: Holter Beat File Upload
    total_tests += 1
    t0 = time.time()
    try:
        sample_beat_path = os.path.join(os.path.dirname(__file__), "..", "test_samples", "sample_beat_v.csv")
        with open(sample_beat_path, "rb") as f:
            content = f.read()
        uf = UploadFile(filename="sample_beat_v.csv", file=io.BytesIO(content))
        res_upload_holter = asyncio.run(predict_ecg_file(file=uf, modality="holter"))
        assert res_upload_holter["primary_diagnosis"] == "V", f"Expected V, got {res_upload_holter['primary_diagnosis']}"
        assert res_upload_holter["modality"] == "holter"
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.8 POST /api/v1/predict/ecg/file (Holter Mode): diagnosis={res_upload_holter['primary_diagnosis']} ({res_upload_holter['diagnosis_title']}) ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.8 Holter Beat File Upload: {e}")

    # Test 4.9: 12-Lead ECG File Upload
    total_tests += 1
    t0 = time.time()
    try:
        sample_12lead_path = os.path.join(os.path.dirname(__file__), "..", "test_samples", "sample_12lead_norm.csv")
        with open(sample_12lead_path, "rb") as f:
            content_12 = f.read()
        uf_12 = UploadFile(filename="sample_12lead_norm.csv", file=io.BytesIO(content_12))
        res_upload_12lead = asyncio.run(predict_ecg_file(file=uf_12, modality="12lead"))
        assert res_upload_12lead["primary_diagnosis"] == "NORM", f"Expected NORM, got {res_upload_12lead['primary_diagnosis']}"
        assert res_upload_12lead["modality"] == "12lead"
        dt = (time.time() - t0) * 1000
        print(f"  [PASS] 4.9 POST /api/v1/predict/ecg/file (12-Lead Mode): diagnosis={res_upload_12lead['primary_diagnosis']} ({res_upload_12lead['diagnosis_title']}) ({dt:.1f}ms)")
        passed_tests += 1
    except Exception as e:
        print(f"  [FAIL] 4.9 12-Lead ECG File Upload: {e}")

    total_time = time.time() - start_time
    print("\n" + "=" * 70)
    print(f"TEST EXECUTION SUMMARY: {passed_tests}/{total_tests} PASSED ({(passed_tests/total_tests)*100:.1f}%)")
    print(f"Total Test Elapsed Time: {total_time:.2f} seconds")
    print("=" * 70)

    return passed_tests == total_tests

if __name__ == "__main__":
    success = run_master_test_suite()
    sys.exit(0 if success else 1)
