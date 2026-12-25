from contextlib import asynccontextmanager
from typing import Optional
from fastapi import FastAPI, HTTPException, Header, Depends, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import numpy as np
import pandas as pd
import os
import secrets
import json
import logging
import warnings
from dotenv import load_dotenv

# Import ECG Deep Learning inference service
from ecg_inference import service as ecg_service

# Load root .env.local and .env
_root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
load_dotenv(os.path.join(_root, ".env.local"))
load_dotenv(os.path.join(_root, ".env"))

warnings.filterwarnings('ignore', category=UserWarning, module='sklearn')

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Model storage
MODELS: dict = {}
METRICS: dict = {}

# ============================================================
# LIFESPAN — model loading is fatal if it fails (B3, T8)
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    base = os.path.dirname(os.path.abspath(__file__))

    # === Clinical Models ===
    required = {
        "scaler":   "models/scaler.pkl",
        "rf":       "models/random_forest.pkl",
        "xgb":      "models/xgboost.pkl",
        "lgbm":     "models/lightgbm.pkl",
        "stacking": "models/stacking_ensemble.pkl",
    }
    for key, rel in required.items():
        path = os.path.join(base, rel)
        try:
            MODELS[key] = joblib.load(path)
        except Exception as exc:
            raise RuntimeError(f"Failed to load required model {rel}: {exc}") from exc
    logger.info("Clinical models loaded (Stacking Ensemble = production)")

    # === Unified ECG Models (optional — missing is a warning, not fatal) ===
    try:
        MODELS['ecg_scaler']   = joblib.load(os.path.join(base, "models/ecg_unified/unified_scaler.pkl"))
        MODELS['ecg_stacking'] = joblib.load(os.path.join(base, "models/ecg_unified/unified_stacking.pkl"))
        logger.info("Unified ECG model loaded (Normal vs Abnormal)")
    except Exception as exc:
        logger.warning("ECG unified model not loaded: %s", exc)

    # === Metrics (T6) — load if present ===
    metrics_path = os.path.join(base, "models/metrics.json")
    if os.path.exists(metrics_path):
        with open(metrics_path) as f:
            METRICS.update(json.load(f))
        logger.info("Model metrics loaded from metrics.json")

    yield
    MODELS.clear()
    METRICS.clear()


app = FastAPI(
    title="CardioAI Prediction API",
    description="API for cardiovascular disease prediction using Machine Learning.",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS — only allow the Next.js server; no wildcard (S4)
_raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
_allowed_origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=False,
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type", "X-API-Key"],
)

# ============================================================
# API KEY AUTHENTICATION (S4)
# ============================================================

async def require_api_key(x_api_key: str = Header(...)):
    expected = os.environ.get("ML_API_KEY", "")
    if not expected:
        raise HTTPException(status_code=500, detail="ML_API_KEY not configured on server")
    if not secrets.compare_digest(x_api_key, expected):
        raise HTTPException(status_code=401, detail="Invalid API key")

# ============================================================
# SCHEMA MODELS
# ============================================================

class ClinicalPredictionRequest(BaseModel):
    age: int               = Field(..., description="Age in years")
    sex: int               = Field(..., description="1 = male; 0 = female")
    chest_pain_type: int   = Field(..., description="1: typical, 2: atypical, 3: non-anginal, 4: asymptomatic")
    resting_bp: int        = Field(..., description="Resting blood pressure (mm Hg)")
    cholesterol: int       = Field(..., description="Serum cholesterol (mg/dl)")
    fasting_blood_sugar: int = Field(..., description="1 = > 120 mg/dl; 0 = < 120 mg/dl")
    resting_ecg: int       = Field(..., description="0: normal, 1: ST-T abnormality, 2: LV hypertrophy")
    max_heart_rate: int    = Field(..., description="Maximum heart rate achieved")
    exercise_angina: int   = Field(..., description="1 = yes; 0 = no")
    oldpeak: float         = Field(..., description="ST depression induced by exercise")
    st_slope: int          = Field(..., description="1: upsloping, 2: flat, 3: downsloping")
    model_type: str        = Field(default="stacking", description="'stacking', 'xgb', 'rf', or 'lgbm'")

class PredictionResponse(BaseModel):
    has_disease: bool
    risk_probability: float
    model_used: str
    dataset: str

class ECGPredictionRequest(BaseModel):
    """Expects exactly 120 statistical features extracted from a 12-lead ECG signal."""
    features: list[float] = Field(..., min_length=120, max_length=120,
                                   description="Exactly 120 ECG feature values (10 stats × 12 leads)")

class ECGPredictionResponse(BaseModel):
    is_abnormal: bool
    abnormality_probability: float
    label: str
    model_used: str

class HealthResponse(BaseModel):
    status: str
    models_loaded: dict
    version: str

# ============================================================
# ROUTES
# ============================================================

@app.get("/", response_model=HealthResponse)
def root():
    return {
        "status": "ok",
        "models_loaded": {
            "clinical_stacking": "stacking" in MODELS,
            "ecg_unified": "ecg_stacking" in MODELS,
        },
        "version": "2.0.0"
    }

@app.get("/health")
def health():
    """Health check — returns 503 if clinical models are not loaded (B3)."""
    loaded = "stacking" in MODELS
    if not loaded:
        raise HTTPException(
            status_code=503,
            detail="Clinical models not loaded. Startup may have failed."
        )
    return {"status": "ok", "models_loaded": True}


@app.post("/api/v1/predict", response_model=PredictionResponse,
          dependencies=[Depends(require_api_key)])
def predict_clinical(request: ClinicalPredictionRequest):
    """Clinical heart disease prediction using 11 clinical parameters."""
    if 'scaler' not in MODELS:
        raise HTTPException(status_code=503, detail="Clinical models not loaded.")

    model_key = request.model_type.lower()
    if model_key not in ['xgb', 'rf', 'lgbm', 'stacking']:
        model_key = 'stacking'

    model  = MODELS[model_key]
    scaler = MODELS['scaler']

    features = pd.DataFrame([{
        "age":                 request.age,
        "sex":                 request.sex,
        "chest pain type":     request.chest_pain_type,
        "resting bp s":        request.resting_bp,
        "cholesterol":         request.cholesterol,
        "fasting blood sugar": request.fasting_blood_sugar,
        "resting ecg":         request.resting_ecg,
        "max heart rate":      request.max_heart_rate,
        "exercise angina":     request.exercise_angina,
        "oldpeak":             request.oldpeak,
        "ST slope":            request.st_slope
    }])

    features_scaled = scaler.transform(features)
    prediction      = int(model.predict(features_scaled)[0])
    probabilities   = model.predict_proba(features_scaled)[0]

    # Verify class ordering before trusting index 1 (T9)
    classes = list(model.classes_) if hasattr(model, 'classes_') else [0, 1]
    pos_idx = classes.index(1) if 1 in classes else 1
    risk_prob = float(probabilities[pos_idx])

    model_names = {
        'xgb': 'XGBoost', 'rf': 'Random Forest',
        'lgbm': 'LightGBM', 'stacking': 'Stacking Ensemble'
    }
    return PredictionResponse(
        has_disease=bool(prediction),
        risk_probability=risk_prob,
        model_used=model_names.get(model_key, 'Stacking Ensemble'),
        dataset="Clinical (UCI + SATLOG + Hungarian + Switzerland)"
    )


@app.post("/api/v1/predict/ecg", response_model=ECGPredictionResponse,
          dependencies=[Depends(require_api_key)])
def predict_ecg(request: ECGPredictionRequest):
    """Universal ECG prediction (Normal vs Abnormal) from pre-extracted signal features.
    Requires exactly 120 features — validated by the Pydantic model (H8)."""
    if 'ecg_stacking' not in MODELS:
        raise HTTPException(status_code=503, detail="ECG model not loaded. Run backend/train_ecg_unified.py first.")

    feats = np.array(request.features).reshape(1, -1)
    feats_scaled  = MODELS['ecg_scaler'].transform(feats)
    prediction    = int(MODELS['ecg_stacking'].predict(feats_scaled)[0])
    probabilities = MODELS['ecg_stacking'].predict_proba(feats_scaled)[0]

    ecg_classes = list(MODELS['ecg_stacking'].classes_) if hasattr(MODELS['ecg_stacking'], 'classes_') else [0, 1]
    pos_idx = ecg_classes.index(1) if 1 in ecg_classes else 1
    abnormal_prob = float(probabilities[pos_idx])

    return ECGPredictionResponse(
        is_abnormal=bool(prediction),
        abnormality_probability=abnormal_prob,
        label="Abnormal ECG" if prediction else "Normal ECG",
        model_used="Unified Stacking Ensemble (PTB-XL + MIT-BIH + Chapman)"
    )


class ECGSignalPredictionRequest(BaseModel):
    signal: list[list[float]] = Field(..., description="12-lead signal matrix (12 leads x N samples)")
    source_name: str = Field(default="Live Ingestion", description="Source or patient tag")


class ECGBeatPredictionRequest(BaseModel):
    beat_waveform: list[float] = Field(..., description="128-sample single heartbeat waveform")
    source_name: str = Field(default="Holter / Telemetry Lead", description="Source descriptor")


@app.post("/api/v1/predict/ecg/file", dependencies=[Depends(require_api_key)])
async def predict_ecg_file(
    file: UploadFile = File(...),
    modality: Optional[str] = Form(None)
):
    """
    Direct ECG file inference: accepts .csv, .mat, or .txt ECG files.
    If modality == 'holter' or file is single-column beat waveform, routes to Model 2 (MIT-BIH Beat CNN).
    Otherwise routes to Model 1 (12-Lead Multi-Dataset ResNet).
    """
    try:
        content = await file.read()
        filename = file.filename or "uploaded_ecg.csv"

        from ecg_preprocessor import parse_ecg_bytes
        raw_arr = parse_ecg_bytes(content, filename)

        # Check if single-beat Holter was requested or auto-detected:
        is_single_beat = (
            modality == "holter"
            or (raw_arr.ndim == 1 and len(raw_arr) <= 500)
            or (raw_arr.shape[0] == 1 and raw_arr.shape[1] <= 500)
        )

        if is_single_beat:
            beat_waveform = raw_arr.flatten().tolist()
            result = ecg_service.predict_beat(beat_waveform, source_name=f"Uploaded Beat: {filename}")
        else:
            result = ecg_service.predict_12lead(raw_arr, filename, is_raw_signal=True)

        return result
    except Exception as exc:
        logger.error("ECG file prediction error: %s", exc)
        raise HTTPException(status_code=422, detail=f"Failed to process ECG file: {str(exc)}")


@app.post("/api/v1/predict/ecg/signal", dependencies=[Depends(require_api_key)])
def predict_ecg_signal(request: ECGSignalPredictionRequest):
    """Model 1: Predict directly from a raw 12-lead signal matrix."""
    try:
        arr = np.array(request.signal, dtype=np.float32)
        result = ecg_service.predict_12lead(arr, request.source_name, is_raw_signal=True)
        return result
    except Exception as exc:
        logger.error("ECG signal prediction error: %s", exc)
        raise HTTPException(status_code=422, detail=f"Failed to process ECG signal: {str(exc)}")


@app.post("/api/v1/predict/ecg/beat", dependencies=[Depends(require_api_key)])
def predict_ecg_beat(request: ECGBeatPredictionRequest):
    """
    Model 2: Ambulatory single-beat arrhythmia classifier (MIT-BIH Arrhythmia Database).
    Classifies single heartbeat into: Normal (N), Supraventricular/PAC (S), Ventricular/PVC (V), Fusion (F), Paced (Q).
    """
    try:
        result = ecg_service.predict_beat(request.beat_waveform, request.source_name)
        return result
    except Exception as exc:
        logger.error("ECG beat prediction error: %s", exc)
        raise HTTPException(status_code=422, detail=f"Failed to process heartbeat: {str(exc)}")


@app.get("/api/v1/ecg/samples")
def get_ecg_samples():
    """Retrieve verified benchmark ECG cases from PTB-XL, Chapman, and MIT-BIH."""
    return {
        "status": "ok",
        "samples_12lead": ecg_service.samples_12lead,
        "samples_holter": ecg_service.samples_holter,
        "descriptions_12lead": ecg_service.model1_descriptions,
        "descriptions_holter": ecg_service.model2_descriptions
    }


@app.get("/api/v1/ecg/metrics")
def get_ecg_metrics():
    """Retrieve deep 1D-ResNet evaluation metrics on test set."""
    return ecg_service.metrics


@app.get("/api/v1/models")
def list_models():
    """List available models and their metrics (served from verified metrics.json if present)."""
    clinical_accuracy = METRICS.get("accuracy", "Unavailable (evaluation pending)")
    clinical_dataset  = METRICS.get("dataset", "Clinical Benchmark Cohort")
    return {
        "clinical": {
            "stacking_ensemble": "stacking" in MODELS,
            "xgboost":           "xgb" in MODELS,
            "random_forest":     "rf" in MODELS,
            "lightgbm":          "lgbm" in MODELS,
            "accuracy":          clinical_accuracy,
            "dataset":           clinical_dataset,
            "models_detail":     METRICS.get("models", {})
        },
        "ecg_unified": {
            "stacking_ensemble": "ecg_stacking" in MODELS,
            "accuracy":          METRICS.get("ecg_accuracy", "Unavailable (ECG benchmark pending)"),
            "overfit_margin":    METRICS.get("ecg_overfit_margin", "Unavailable"),
            "datasets":          "PTB-XL + MIT-BIH + Chapman ECG",
            "task":              "Binary (Normal vs Abnormal)"
        }
    }
