"""
Automated validation, security, ECG, and concurrency tests for the FastAPI ML service.
Uses FastAPI TestClient against `main.app` with real 13-feature and ECG models.
"""
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ["ML_API_KEY"] = "test-ml-api-key-2026"
os.environ["LOKY_MAX_CPU_COUNT"] = "1"

from fastapi.testclient import TestClient
from main import app

VALID_HEADERS = {"X-API-Key": "test-ml-api-key-2026"}

VALID_PAYLOAD = {
    "age": 58,
    "sex": 1,
    "chest_pain_type": 2,
    "resting_bp": 142,
    "cholesterol": 246,
    "fasting_blood_sugar": 0,
    "resting_ecg": 1,
    "max_heart_rate": 148,
    "exercise_angina": 1,
    "oldpeak": 1.6,
    "st_slope": 2,
    "ca": 0,
    "thal": 3,
    "model_type": "stacking",
}


def run():
    # Loading can succeed while the first transform fails across sklearn versions.
    with patch("sklearn.impute.SimpleImputer.transform", side_effect=AttributeError("_fill_dtype")):
        try:
            with TestClient(app):
                raise AssertionError("An incompatible pipeline must never become ready")
        except RuntimeError as exc:
            assert "Clinical inference startup check failed" in str(exc)
            assert isinstance(exc.__cause__, AttributeError)

    with TestClient(app) as client:
        # 1. Health check
        r = client.get("/health")
        assert r.status_code == 200, r.text

        # 2. API key authentication failures
        assert client.post("/api/v1/predict", json=VALID_PAYLOAD).status_code == 422  # missing X-API-Key header
        assert client.post("/api/v1/predict", json=VALID_PAYLOAD, headers={"X-API-Key": "wrong"}).status_code == 401
        assert client.get("/api/v1/models", headers={"X-API-Key": "wrong"}).status_code == 401
        assert client.get("/api/v1/ecg/samples", headers={"X-API-Key": "wrong"}).status_code == 401

        # 3. Valid 13-feature prediction + SHAP explanation
        r = client.post("/api/v1/predict", json=VALID_PAYLOAD, headers=VALID_HEADERS)
        assert r.status_code == 200, r.text
        data = r.json()
        assert 0.0 <= data["risk_probability"] <= 1.0
        assert data["model_version"] == "3.0.0-uci13"
        assert data["explanation"] is not None
        assert len(data["explanation"]["contributions"]) == 13

        # 4. Missing fields (incomplete 11-feature payload rejected)
        incomplete = {k: v for k, v in VALID_PAYLOAD.items() if k not in ("ca", "thal")}
        assert client.post("/api/v1/predict", json=incomplete, headers=VALID_HEADERS).status_code == 422

        # 5. Out-of-range & invalid values rejected
        bad_age = {**VALID_PAYLOAD, "age": 5}
        assert client.post("/api/v1/predict", json=bad_age, headers=VALID_HEADERS).status_code == 422
        bad_ca = {**VALID_PAYLOAD, "ca": 9}
        assert client.post("/api/v1/predict", json=bad_ca, headers=VALID_HEADERS).status_code == 422
        bad_thal = {**VALID_PAYLOAD, "thal": 0}
        assert client.post("/api/v1/predict", json=bad_thal, headers=VALID_HEADERS).status_code == 422

        # 6. Unsupported model_type rejected (no silent fallback)
        bad_model = {**VALID_PAYLOAD, "model_type": "deep_magic"}
        assert client.post("/api/v1/predict", json=bad_model, headers=VALID_HEADERS).status_code == 422

        # 7. ECG upload validation (unsupported, empty, invalid content)
        r_ext = client.post(
            "/api/v1/predict/ecg/file",
            files={"file": ("malware.exe", b"MZ...", "application/octet-stream")},
            headers=VALID_HEADERS,
        )
        assert r_ext.status_code == 415

        r_empty = client.post(
            "/api/v1/predict/ecg/file",
            files={"file": ("empty.csv", b"", "text/csv")},
            headers=VALID_HEADERS,
        )
        assert r_empty.status_code == 422

        r_bad_csv = client.post(
            "/api/v1/predict/ecg/file",
            files={"file": ("bad.csv", b"not,numeric,data\nfoo,bar,baz\n", "text/csv")},
            headers=VALID_HEADERS,
        )
        assert r_bad_csv.status_code == 422

        # 8. Concurrent prediction requests
        def call_once(_):
            resp = client.post("/api/v1/predict", json=VALID_PAYLOAD, headers=VALID_HEADERS)
            assert resp.status_code == 200
            return resp.json()["risk_probability"]

        with ThreadPoolExecutor(max_workers=6) as pool:
            probs = list(pool.map(call_once, range(12)))
        assert len(probs) == 12
        assert all(abs(p - probs[0]) < 1e-6 for p in probs)

    print("PASS: All FastAPI validation, auth, ECG upload, and concurrency tests passed!")


if __name__ == "__main__":
    run()
