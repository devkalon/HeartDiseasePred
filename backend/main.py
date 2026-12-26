from explanation import explain
from contextlib import asynccontextmanager
from typing import Literal, Optional
import math
from fastapi import FastAPI, HTTPException, Header, Depends, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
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

    if not os.environ.get("ML_API_KEY", "").strip():
        raise RuntimeError("ML_API_KEY environment variable must be set at startup.")

    # === Clinical Models (13-Feature UCI Pipeline) ===
    required = {
        "imputer":  "models/imputer.pkl",
        "scaler":   "models/scaler.pkl",
        "lr":       "models/logistic_regression.pkl",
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
    # Deserialization alone can succeed with an incompatible sklearn runtime.
    try:
        verify_clinical_pipeline()
    except Exception as exc:
        MODELS.clear()
        raise RuntimeError("Clinical inference startup check failed. Check model and dependency versions.") from exc
    logger.info("Clinical prediction startup check passed")

    # === Unified ECG Models (optional — missing is a warning, not fatal) ===
    try:
        MODELS['ecg_scaler']   = joblib.load(os.path.join(base, "models/ecg_unified/unified_scaler.pkl"))
        MODELS['ecg_stacking'] = joblib.load(os.path.join(base, "models/ecg_unified/unified_stacking.pkl"))
        logger.info("Unified ECG model loaded (Normal vs Abnormal)")
        ecg_metrics_path = os.path.join(base, "models/ecg_unified/metrics.json")
        if os.path.exists(ecg_metrics_path):
            with open(ecg_metrics_path) as f:
                METRICS["unified"] = json.load(f)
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
    age: int                 = Field(..., ge=18, le=120, description="Age in years")
    sex: int                 = Field(..., ge=0, le=1, description="1 = male; 0 = female")
    chest_pain_type: int     = Field(..., ge=1, le=4, description="1: typical, 2: atypical, 3: non-anginal, 4: asymptomatic")
    resting_bp: int          = Field(..., ge=60, le=260, description="Resting blood pressure (mm Hg)")
    cholesterol: int         = Field(..., ge=80, le=700, description="Serum cholesterol (mg/dl)")
    fasting_blood_sugar: int = Field(..., ge=0, le=1, description="1 = > 120 mg/dl; 0 = <= 120 mg/dl")
    resting_ecg: int         = Field(..., ge=0, le=2, description="0: normal, 1: ST-T abnormality, 2: LV hypertrophy")
    max_heart_rate: int      = Field(..., ge=50, le=230, description="Maximum heart rate achieved")
    exercise_angina: int     = Field(..., ge=0, le=1, description="1 = yes; 0 = no")
    oldpeak: float           = Field(..., ge=-3.0, le=10.0, description="ST depression induced by exercise")
    st_slope: int            = Field(..., ge=1, le=3, description="1: upsloping, 2: flat, 3: downsloping")
    ca: int                  = Field(..., ge=0, le=3, description="Number of major vessels colored by fluoroscopy (0-3)")
    thal: int                = Field(..., ge=1, le=3, description="Thalassemia: 1 = normal, 2 = fixed defect, 3 = reversible defect")
    model_type: Literal["stacking", "xgb", "rf", "lgbm", "lr"] = Field(
        default="stacking",
        description="Supported models: 'stacking', 'xgb', 'rf', 'lgbm', or 'lr'",
    )

    @field_validator("oldpeak")
    @classmethod
    def check_finite_oldpeak(cls, v: float) -> float:
        if not math.isfinite(v):
            raise ValueError("oldpeak must be a finite number")
        return v

class Explanation(BaseModel):
    baseline: float
    contributions: dict[str, float]


class PredictionResponse(BaseModel):
    explanation: Optional[Explanation] = None
    has_disease: bool
    risk_probability: float
    model_used: str
    model_version: str
    dataset: str
    warning: str = "For research and clinical decision support only. Not a standalone medical diagnosis."

class ECGPredictionRequest(BaseModel):
    """Expects exactly 120 statistical features extracted from a 12-lead ECG signal."""
    features: list[float] = Field(..., min_length=120, max_length=120,
                                   description="Exactly 120 ECG feature values (10 stats × 12 leads)")

class ECGPredictionResponse(BaseModel):
    warning: str = "Research only. Evaluated on an internal split of mixed ECG cohorts."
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
    loaded = "stacking" in MODELS and ecg_service.model1 is not None and ecg_service.model2 is not None
    if not loaded:
        raise HTTPException(
            status_code=503,
            detail="One or more required inference models are unavailable."
        )
    return {"status": "ok", "models_loaded": True}


@app.post("/api/v1/predict", response_model=PredictionResponse,
          dependencies=[Depends(require_api_key)])
def predict_clinical(request: ClinicalPredictionRequest):
    return _clinical_inference(request, include_explanation=True)


def verify_clinical_pipeline():
    # Synthetic input only. No patient records are read or stored.
    sample = ClinicalPredictionRequest(
        age=51, sex=0, chest_pain_type=2, resting_bp=125, cholesterol=199,
        fasting_blood_sugar=0, resting_ecg=0, max_heart_rate=145,
        exercise_angina=0, oldpeak=1.0, st_slope=2, ca=0, thal=1,
    )
    _clinical_inference(sample, include_explanation=False)


def _clinical_inference(request: ClinicalPredictionRequest, *, include_explanation: bool):
    """Clinical heart disease risk estimation using all 13 UCI parameters."""
    if 'scaler' not in MODELS or 'imputer' not in MODELS:
        raise HTTPException(status_code=503, detail="Clinical models not loaded.")

    model_key = request.model_type.lower()
    if model_key not in ('xgb', 'rf', 'lgbm', 'lr', 'stacking') or model_key not in MODELS:
        raise HTTPException(status_code=400, detail=f"Unsupported model_type '{request.model_type}'.")

    model   = MODELS[model_key]
    imputer = MODELS['imputer']
    scaler  = MODELS['scaler']

    features = pd.DataFrame([{
        "age":      request.age,
        "sex":      request.sex,
        "cp":       request.chest_pain_type,
        "trestbps": request.resting_bp,
        "chol":     request.cholesterol,
        "fbs":      request.fasting_blood_sugar,
        "restecg":  request.resting_ecg,
        "thalach":  request.max_heart_rate,
        "exang":    request.exercise_angina,
        "oldpeak":  request.oldpeak,
        "slope":    request.st_slope,
        "ca":       request.ca,
        "thal":     request.thal,
    }])

    features_imp    = imputer.transform(features)
    features_scaled = scaler.transform(features_imp)
    prediction      = int(model.predict(features_scaled)[0])
    probabilities   = model.predict_proba(features_scaled)[0]

    # Verify class ordering and output validity
    classes = list(model.classes_) if hasattr(model, 'classes_') else [0, 1]
    pos_idx = classes.index(1) if 1 in classes else 1
    risk_prob = float(probabilities[pos_idx])

    if prediction not in (0, 1) or not math.isfinite(risk_prob) or not (0.0 <= risk_prob <= 1.0):
        raise HTTPException(status_code=500, detail="Model produced an invalid prediction output.")

    model_names = {
        'lr': 'Logistic Regression',
        'xgb': 'XGBoost',
        'rf': 'Random Forest',
        'lgbm': 'LightGBM',
        'stacking': 'Stacking Ensemble',
    }
    explanation = None
    if include_explanation:
        try:
            explanation = explain(model, features_scaled, pos_idx, risk_prob)
        except Exception:
            logger.exception("Clinical explanation unavailable")
    return PredictionResponse(
        explanation=explanation,
        has_disease=bool(prediction),
        risk_probability=risk_prob,
        model_used=model_names[model_key],
        model_version=METRICS.get("model_version", "3.0.0-uci13"),
        dataset=METRICS.get("dataset", "UCI Cleveland (Deduplicated 13-Feature Cohort)"),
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
        model_used="Unified Stacking Ensemble (PTB-XL + PTB Diagnostic + MIT-BIH + Chapman)"
    )


class ECGSignalPredictionRequest(BaseModel):
    signal: list[list[float]] = Field(..., description="12-lead signal matrix (12 leads x N samples)")
    source_name: str = Field(default="Live Ingestion", description="Source or patient tag")


class ECGBeatPredictionRequest(BaseModel):
    beat_waveform: list[float] = Field(..., description="128-sample single heartbeat waveform")
    source_name: str = Field(default="Holter / Telemetry Lead", description="Source descriptor")


MAX_ECG_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_ECG_EXTENSIONS = {".csv", ".mat", ".txt", ".tsv"}


@app.post("/api/v1/predict/ecg/file", dependencies=[Depends(require_api_key)])
async def predict_ecg_file(
    file: UploadFile = File(...),
    modality: Optional[str] = Form(None)
):
    """
    Direct ECG file inference: accepts .csv, .mat, .txt, or .tsv ECG files up to 10 MB.
    """
    filename = file.filename or "uploaded_ecg.csv"
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_ECG_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Unsupported ECG file format. Upload .csv, .mat, .txt, or .tsv.")

    try:
        content = await file.read(MAX_ECG_UPLOAD_BYTES + 1)
        if len(content) == 0:
            raise HTTPException(status_code=422, detail="Uploaded ECG file is empty.")
        if len(content) > MAX_ECG_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="ECG file exceeds maximum 10 MB size limit.")

        from ecg_preprocessor import parse_ecg_bytes
        raw_arr = parse_ecg_bytes(content, filename)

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
    except HTTPException:
        raise
    except ValueError as exc:
        logger.warning("Invalid ECG file upload: %s", exc)
        raise HTTPException(status_code=422, detail=str(exc))
    except RuntimeError as exc:
        logger.error("ECG model unavailable: %s", exc)
        raise HTTPException(status_code=503, detail="ECG analysis model is currently unavailable.")
    except Exception:
        logger.exception("Unexpected ECG file prediction error")
        raise HTTPException(status_code=500, detail="Unable to process ECG file.")


@app.post("/api/v1/predict/ecg/signal", dependencies=[Depends(require_api_key)])
def predict_ecg_signal(request: ECGSignalPredictionRequest):
    """Model 1: Predict directly from a raw 12-lead signal matrix."""
    try:
        arr = np.array(request.signal, dtype=np.float32)
        result = ecg_service.predict_12lead(arr, request.source_name, is_raw_signal=True)
        return result
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except RuntimeError:
        raise HTTPException(status_code=503, detail="ECG 12-lead model is currently unavailable.")
    except Exception:
        logger.exception("ECG signal prediction error")
        raise HTTPException(status_code=500, detail="Unable to process ECG signal.")


@app.post("/api/v1/predict/ecg/beat", dependencies=[Depends(require_api_key)])
def predict_ecg_beat(request: ECGBeatPredictionRequest):
    """
    Model 2: Ambulatory single-beat arrhythmia classifier (MIT-BIH Arrhythmia Database).
    """
    try:
        result = ecg_service.predict_beat(request.beat_waveform, request.source_name)
        return result
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except RuntimeError:
        raise HTTPException(status_code=503, detail="ECG beat model is currently unavailable.")
    except Exception:
        logger.exception("ECG beat prediction error")
        raise HTTPException(status_code=500, detail="Unable to process heartbeat.")


@app.get("/api/v1/ecg/samples", dependencies=[Depends(require_api_key)])
def get_ecg_samples():
    """Retrieve verified benchmark ECG cases from PTB-XL, Chapman, and MIT-BIH."""
    return {
        "status": "ok",
        "samples_12lead": ecg_service.samples_12lead,
        "samples_holter": ecg_service.samples_holter,
        "descriptions_12lead": ecg_service.model1_descriptions,
        "descriptions_holter": ecg_service.model2_descriptions
    }


@app.get("/api/v1/ecg/metrics", dependencies=[Depends(require_api_key)])
def get_ecg_metrics():
    """Retrieve deep 1D-ResNet evaluation metrics on test set."""
    return ecg_service.metrics


@app.get("/api/v1/models", dependencies=[Depends(require_api_key)])
def list_models():
    """List available models and their metrics (served from verified metrics.json if present)."""
    clinical_accuracy = METRICS.get("accuracy", "Unavailable (evaluation pending)")
    clinical_dataset  = METRICS.get("dataset", "Clinical Benchmark Cohort")
    unified = METRICS.get("unified", {})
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
            "accuracy":          f"{unified['accuracy']:.2%}" if unified else "Unavailable",
            "cv_accuracy":       f"{unified['cv_accuracy']:.2%}" if unified else "Unavailable",
            "overfit_margin":    "Unavailable",
            "datasets":          "PTB-XL + PTB Diagnostic + MIT-BIH + Chapman ECG",
            "task":              "Binary (Normal vs Abnormal)"
        }
    }


import asyncio
import hashlib
import hmac
import time
from fastapi import WebSocket, WebSocketDisconnect


@app.websocket("/ws/ecg")
async def live_ecg(ws: WebSocket):
    secret = os.environ.get("ML_API_KEY", "")
    if not secret or ws.headers.get("origin") not in _allowed_origins:
        await ws.close(code=1008)
        return
    await ws.accept()
    try:
        auth = await asyncio.wait_for(ws.receive_text(), 5)
        if len(auth) > 512:
            raise ValueError()
        payload, signature = json.loads(auth)["ticket"].rsplit(".", 1)
        purpose, expiry, nonce = payload.split(".")
        expected = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if (purpose != "ecg" or not hmac.compare_digest(signature, expected)
                or not time.time() < int(expiry) <= time.time() + 65):
            raise ValueError()
        await ws.send_json({"ready": True})
        while True:
            frame = await asyncio.wait_for(ws.receive_text(), 10)
            if len(frame) > 8192:
                raise ValueError()
            if time.time() >= int(expiry) - 2:
                await ws.send_json({"renew": True})
                break
            window = json.loads(frame)["beat_waveform"]
            if (not isinstance(window, list) or len(window) != 128
                    or any(type(x) not in (float, int) or not math.isfinite(x)
                           or abs(x) > 1e6 for x in window)):
                raise ValueError()
            result = await asyncio.to_thread(ecg_service.predict_beat, window)
            await ws.send_json({"beat_class": result["primary_diagnosis"],
                                "confidence": result["confidence"],
                                "is_abnormal": result["is_abnormal"],
                                "beat_points": result["beat_points"]})
            await asyncio.sleep(0.1)
        await ws.close()
    except WebSocketDisconnect:
        return
    except (ValueError, TypeError, KeyError, AttributeError, OverflowError, asyncio.TimeoutError):
        await ws.close(code=1008)
    except Exception:
        await ws.close(code=1011)
