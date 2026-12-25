"""
CardioAI Direct Route & Schema Test Suite
Directly invokes FastAPI route handler functions to verify business logic,
schemas, models, and outputs without ASGI/anyio subprocess deadlock.
"""

import os
import sys
import numpy as np

# Configure test API key
TEST_API_KEY = "cardioai-test-key-2026"
os.environ["ML_API_KEY"] = TEST_API_KEY
os.environ["LOKY_MAX_CPU_COUNT"] = "1"

# Ensure backend root is on Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import main
from main import (
    health, list_models, predict_clinical, predict_ecg_signal,
    predict_ecg_beat, get_ecg_samples, get_ecg_metrics,
    ClinicalPredictionRequest, ECGSignalPredictionRequest, ECGBeatPredictionRequest,
    MODELS, METRICS
)
import joblib

def setup_models():
    base = os.path.dirname(os.path.abspath(__file__))
    required = {
        "scaler":   "models/scaler.pkl",
        "rf":       "models/random_forest.pkl",
        "xgb":      "models/xgboost.pkl",
        "lgbm":     "models/lightgbm.pkl",
        "stacking": "models/stacking_ensemble.pkl",
    }
    for key, rel in required.items():
        path = os.path.join(base, rel)
        MODELS[key] = joblib.load(path)

    metrics_path = os.path.join(base, "models/metrics.json")
    if os.path.exists(metrics_path):
        import json
        with open(metrics_path) as f:
            METRICS.update(json.load(f))


def run_all_route_tests():
    print("==================================================")
    print("STARTING CARDIOAI FASTAPI BACKEND DIRECT TESTS")
    print("==================================================")
    setup_models()

    # TEST 1: Health
    print("\nAPI TEST 1: GET /health")
    h_res = health()
    assert h_res["status"] == "ok", f"Unexpected health status: {h_res}"
    assert h_res["models_loaded"] is True, f"Models not loaded: {h_res}"
    print(f"  [✓] Health check passed: {h_res}")

    # TEST 2: Models
    print("\nAPI TEST 2: GET /api/v1/models")
    m_res = list_models()
    assert "clinical" in m_res, "Missing clinical models"
    assert "ecg_unified" in m_res, "Missing ecg_unified models"
    print(f"  [✓] Model list retrieved successfully (clinical & ecg_unified reported).")

    # TEST 3: Clinical Prediction
    print("\nAPI TEST 3: POST /api/v1/predict")
    req = ClinicalPredictionRequest(
        age=58, sex=1, chest_pain_type=3, resting_bp=142, cholesterol=245,
        fasting_blood_sugar=0, resting_ecg=1, max_heart_rate=138,
        exercise_angina=1, oldpeak=1.8, st_slope=2, model_type="stacking"
    )
    p_res = predict_clinical(req)
    assert hasattr(p_res, "risk_probability"), "Missing risk_probability"
    print(f"  [✓] Clinical prediction: disease={p_res.has_disease}, risk_prob={p_res.risk_probability:.4f}")

    # TEST 4: 12-Lead Signal Prediction
    print("\nAPI TEST 4: POST /api/v1/predict/ecg/signal")
    synth_signal = np.random.randn(12, 1000).tolist()
    ecg_req = ECGSignalPredictionRequest(
        signal=synth_signal,
        source_name="Direct Route Test"
    )
    sig_res = predict_ecg_signal(ecg_req)
    assert "primary_diagnosis" in sig_res, "Missing primary_diagnosis"
    assert "probabilities" in sig_res, "Missing probabilities"
    assert len(sig_res["probabilities"]) == 7, "Expected 7 classes"
    print(f"  [✓] 12-Lead ECG response: primary={sig_res['primary_diagnosis']}, confidence={sig_res['confidence']:.2f}%")

    # TEST 5: Wearable Beat Prediction
    print("\nAPI TEST 5: POST /api/v1/predict/ecg/beat")
    synth_beat = np.random.randn(130).tolist()
    beat_req = ECGBeatPredictionRequest(
        beat_waveform=synth_beat,
        source_name="Direct Route Test"
    )
    beat_res = predict_ecg_beat(beat_req)
    assert "primary_diagnosis" in beat_res, "Missing primary_diagnosis"
    assert "probabilities" in beat_res, "Missing probabilities"
    assert len(beat_res["probabilities"]) == 5, "Expected 5 classes"
    print(f"  [✓] Wearable beat response: predicted={beat_res['primary_diagnosis']} ({beat_res['diagnosis_title']}), confidence={beat_res['confidence']:.2f}%")

    # TEST 6: Samples
    print("\nAPI TEST 6: GET /api/v1/ecg/samples")
    samples_res = get_ecg_samples()
    assert "samples_12lead" in samples_res, "Missing samples_12lead"
    assert "samples_holter" in samples_res, "Missing samples_holter"
    print(f"  [✓] Samples retrieved: {len(samples_res['samples_12lead'])} 12-lead, {len(samples_res['samples_holter'])} MIT-BIH")

    # TEST 7: Metrics
    print("\nAPI TEST 7: GET /api/v1/ecg/metrics")
    metrics_res = get_ecg_metrics()
    assert "model1_12lead" in metrics_res, "Missing model1_12lead"
    assert "model2_mitbih" in metrics_res, "Missing model2_mitbih"
    print(f"  [✓] Model 1 Macro ROC-AUC: {metrics_res['model1_12lead'].get('macro_auc', 'N/A')}")
    print(f"  [✓] Model 2 Inter-Patient Acc: {metrics_res['model2_mitbih'].get('accuracy', 'N/A')}%")

    print("\n==================================================")
    print("ALL 7 FASTAPI BACKEND ROUTE TESTS PASSED! (100%)")
    print("==================================================")

if __name__ == "__main__":
    run_all_route_tests()
