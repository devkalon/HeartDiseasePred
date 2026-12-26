# CardioAI 🫀⚡
> **Predict Heart Disease Before It Predicts You.**

CardioAI is an enterprise-grade, full-stack cardiovascular risk assessment and diagnostic platform. Powered by **Next.js 16**, **React 19**, **Prisma ORM**, and a high-performance **Python FastAPI Machine Learning microservice**, CardioAI combines multi-model Stacking Ensembles, Explainable AI (XAI with SHAP), 12-lead ECG signal classification, and role-based clinical workflow management into a unified healthcare ecosystem.

---

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-2.0.0-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python)](https://python.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7.9-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)

---

## 📋 Table of Contents

- [Executive Summary & Capabilities](#-executive-summary--capabilities)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Key Features & Role-Based Portals](#-key-features--role-based-portals)
- [Local test accounts](#local-test-accounts)
- [Machine Learning & AI Architecture](#-machine-learning--ai-architecture)
- [Project Directory Structure](#-project-directory-structure)
- [Prerequisites & Environment Setup](#-prerequisites--environment-setup)
- [Installation & Quick Start Guide](#-installation--quick-start-guide)
- [RESTful API Reference](#-restful-api-reference)
- [Database Schema & Security](#-database-schema--security)
- [Build & Deployment](#-build--deployment)
- [Troubleshooting & FAQ](#-troubleshooting--faq)
- [License & Acknowledgments](#-license--acknowledgments)

---

## 🎯 Executive Summary & Capabilities

CardioAI addresses the leading global cause of mortality—cardiovascular disease (CVD)—by providing early, accurate, and interpretable risk assessments. It bridges clinical data science with modern web technology, offering:

1. **Multi-Parametric Clinical Prediction**: Evaluates 13 patient biomarkers (e.g., ST depression, serum cholesterol, resting blood pressure, max heart rate) through trained ML classifiers evaluated on held-out and cross-validation splits.
2. **Unified 12-Lead ECG Classification**: Analyzes statistical signal extractions across 120 features to distinguish between Normal and Abnormal ECG rhythms using models trained on PTB-XL, MIT-BIH, and Chapman datasets.
3. **Explainable AI (XAI)**: Demystifies "black box" ML models using SHAP (SHapley Additive exPlanations), enabling clinicians and patients to understand the specific risk drivers behind each score.
4. **Interactive RAG AI Medical Assistant**: Conversational health agent built for patient guidance, medical jargon simplification, and lifestyle recommendation tracking.
5. **Role-Based Portals (RBAC)**: Tailored operational environments for **Patients**, **Attending Physicians**, **Hospital Management**, and **System Administrators**.
6. **Automated Clinical Reporting**: Real-time generation of downloadable, high-fidelity PDF diagnostic summaries with visual risk telemetry.

---

## 🏗️ System Architecture

```
                                  +---------------------------------------+
                                  |          Client Web Browser           |
                                  |  (Next.js 16 + React 19 + Tailwind v4) |
                                  +-------------------+-------------------+
                                                      |
                                       HTTPS / JSON   |   JWT Cookie Auth
                                                      v
                                  +-------------------+-------------------+
                                  |       Next.js API & App Router        |
                                  |     (Authentication, RBAC, SSR)      |
                                  +---------+-------------------+---------+
                                            |                   |
                         Prisma Client ORM  |                   | REST API Requests
                                            v                   v
                        +-------------------+---+   +-----------+-------------------+
                        |   PostgreSQL /    |   | Python FastAPI ML Service |
                        |   SQLite DB       |   | (Port 8000 / Uvicorn Engine) |
                        +-------------------+   +-----------+-------------------+
                                                            |
                                              Joblib Models | (Scikit-Learn, XGBoost,
                                                            v  LightGBM, Stacking)
                                                +-----------+-------------------+
                                                | Serialized ML Model Artifacts |
                                                |   (*.pkl Clinical & ECG)      |
                                                +-------------------------------+
```

---

## 🛠️ Technology Stack

### Frontend Application
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Server Actions, API Routes)
- **UI Core**: [React 19](https://react.dev/), [TypeScript 5](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/), Custom Design Tokens, CSS Glassmorphism
- **Animations & 3D**: [Framer Motion](https://www.framer.com/motion/), [Three.js](https://threejs.org/) / [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- **Data Visualization**: [Recharts](https://recharts.org/), Lucide React Icons
- **Document Export**: `jspdf`, `html2canvas`

### Backend & Machine Learning Microservice
- **API Framework**: [FastAPI 2.0.0](https://fastapi.tiangolo.com/) (Async ASGI with Uvicorn)
- **ML Classifiers**: XGBoost, LightGBM, Random Forest, Stacking Classifier Ensemble
- **Data Engineering**: Pandas, NumPy, Scikit-learn, Joblib
- **Validation**: PyDantic v2 schema enforcement

### Database, Auth & Security
- **Database**: PostgreSQL (Production) / SQLite `dev.db` (Local Development)
- **ORM**: [Prisma 7.9](https://www.prisma.io/)
- **Authentication**: JWT (`jose` library) with `httpOnly` secure cookies
- **Password Security**: `bcryptjs` salted hashing
- **Access Control**: Next.js Edge Middleware RBAC protection

---

## 🔑 Key Features & Role-Based Portals

CardioAI provides customized dashboards based on user privileges:

| Portal | Core Functionalities & Features |
| :--- | :--- |
| **🩺 Patient Portal** | View risk prediction history, view Shapley contributions, generate PDF reports, consult the RAG AI Assistant, manage appointments & profile settings. |
| **👨‍⚕️ Doctor Portal** | Review assigned patient queues, analyze clinical parameter breakdowns, validate AI predictions, leave clinical notes, issue diagnostic reports. |
| **🏥 Hospital Management**| Hospital analytics overview, department productivity monitoring, staff & doctor directory, appointment schedules, inventory & billing overview. |
| **⚙️ Admin Portal** | System user management (CRUD), AI model accuracy tracking & re-training status, dataset management, system server logs, operational metrics. |

---

## Local test accounts

Use a disposable local database and a unique LOCAL_SEED_PASSWORD for development fixtures. Never seed a shared database. Public registration creates patient accounts only.


## 📊 Machine Learning & AI Architecture

### 1. Clinical Parameter Model
Evaluates patient biomarker data across 13 key parameters:
- **Parameters**: Age, Sex, Chest Pain Type (1-4), Resting BP, Serum Cholesterol, Fasting Blood Sugar, Resting ECG, Max Heart Rate, Exercise Induced Angina, ST Oldpeak, ST Slope, ca and thal.
- **Combined Training Dataset**: Aggregated Cleveland, Hungarian, Switzerland, Long Beach VA, and SATLOG datasets (1,190+ instances).
- [Recorded clinical metrics](backend/models/metrics.json) include test accuracy, cross-validation accuracy and per-model scores.
- Clinical predictions use exact single-reference Shapley values across the input features. The reference is the training mean in each input dimension.

### PTB Diagnostic label provenance

The [PhysioNet PTB Diagnostic ECG Database v1.0.0](https://physionet.org/content/ptbdb/1.0.0/) provides record headers. Run `python backend/ptb_labels.py` to rebuild the checked-in index from the admission reason. Of 549 records, 368 map to myocardial infarction and 80 to healthy control. The remaining 101 are excluded. The 12-lead trainer groups PTB Diagnostic recordings by patient. The binary trainers take one recording per PTB patient.

Run `npm test`, `npm run typecheck` and `python backend/test_regressions.py` to check the prediction flow, benchmark consistency, labels and explanations.

### 2. Unified 12-Lead ECG Model
- **Features**: 120 extracted statistical signal features (10 stats × 12 leads).
- **Datasets**: Combined PTB-XL, PTB Diagnostic, MIT-BIH Arrhythmia, and Chapman University ECG datasets.
- **Classification**: Binary rhythm detection (Normal ECG vs Abnormal ECG).
- The [binary classifier](backend/models/ecg_unified/metrics.json) was retrained with one PTB Diagnostic recording per patient and MIT-BIH beats grouped by recording for the holdout and outer cross-validation splits. The separate [12-lead ResNet](backend/models/ecg/model1_12lead_metrics.json) was retrained with corrected PTB labels. Its internal test results include low hypertrophy recall. Research use only.

---

## 📁 Project Directory Structure

```
cardioai-app/
├── backend/                        # Python FastAPI Machine Learning Microservice
│   ├── main.py                     # FastAPI routes & model inference endpoints
│   ├── train.py                    # Clinical ML model training script
│   ├── train_ecg_unified.py        # 12-Lead ECG signal training pipeline
│   ├── requirements.txt            # Python dependencies
│   └── models/                     # Serialized model artifacts (.pkl files)
│       ├── random_forest.pkl
│       ├── xgboost.pkl
│       ├── lightgbm.pkl
│       ├── stacking_ensemble.pkl
│       └── scaler.pkl
├── prisma/                         # Database ORM Configuration
│   ├── schema.prisma               # Models for User, PredictionRecord, Dataset
│   └── dev.db                      # SQLite database (Development)
├── src/                            # Next.js Application Source
│   ├── app/                        # Next.js App Router Pages & API Routes
│   │   ├── (auth)/                 # Login, Register, Forgot Password
│   │   ├── admin/                  # Administrator Portal
│   │   ├── api/                    # Next.js API Routes (/api/auth/login, etc.)
│   │   ├── doctor/                 # Attending Physician Portal
│   │   ├── management/             # Hospital Management Portal
│   │   ├── patient/                # Patient Dashboard & XAI Hub
│   │   ├── prediction/             # Interactive Heart Risk Prediction Form
│   │   ├── analytics/              # Data Science & EDA Visualizations
│   │   ├── education/              # Patient Health Encyclopedia
│   │   ├── technology/             # Interactive Architecture & Security RTM
│   │   ├── layout.tsx              # Root App Layout & Font Provider
│   │   └── page.tsx                # Landing Page
│   ├── components/                 # Reusable UI Component Library
│   │   ├── ui/                     # Shadcn / Custom UI Components (Button, Input, Badge)
│   │   ├── navbar.tsx              # Navigation Bar Component
│   │   └── footer.tsx              # Footer Component
│   ├── lib/                        # Core Utilities & Helpers
│   │   ├── auth.ts                 # JWT Token Signing & Verification (jose)
│   │   ├── db.ts                   # Prisma Client Singleton
│   │   ├── constants.ts            # Application Routes & Demo Accounts
│   │   └── utils.ts                # Tailwind merge & utility functions
│   ├── middleware.ts               # Next.js Edge Middleware for RBAC security
│   └── types/                      # TypeScript Interfaces & Definitions
├── public/                         # Static Assets (Logos, Icons, Images)
├── .env                            # Environment Variables
├── next.config.ts                  # Next.js Configuration
├── package.json                    # Node.js Dependencies & Scripts
├── tsconfig.json                   # TypeScript Configuration
└── README.md                       # Project Documentation
```

---

## ⚡ Prerequisites & Environment Setup

Use Node.js 24, Python 3.11, PostgreSQL and Git. Copy .env.example to .env.local and supply your own database connection strings, separate random JWT and ML secrets and a trusted FastAPI origin. Keep secrets out of source control. See [REALTIME.md](REALTIME.md) for the database setup order, secure WebSocket configuration and email delivery.

## Installation & Quick Start Guide

From the project root, run the following in a Python virtual environment.

```sh
npm ci
npx prisma generate
python -m pip install -r backend/requirements.txt
python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
```

In another terminal run `npm run dev` and open http://localhost:3000. Set ALLOWED_ORIGINS to this exact origin. Use `npm run check` for lint, TypeScript, unit tests and the production build. Database and browser tests require the dedicated local setup in [REALTIME.md](REALTIME.md).

## RESTful API Reference

### 1. Authentication Endpoints (Next.js API)

#### `POST /api/auth/login`
Authenticates user against database, returns user details, and attaches `token` in an `httpOnly` secure cookie.
- **Request Body**:
  ```json
  {
    "email": "doctor@cardioai.com",
    "password": "<your password>"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "message": "Logged in successfully",
    "user": {
      "id": "uuid-v4",
      "name": "Dr. Sarah Wilson",
      "email": "doctor@cardioai.com",
      "role": "doctor"
    }
  }
  ```

#### `POST /api/auth/register`
Creates a patient account. Staff provisioning requires an authorized administrator or manager.

---

### 2. Machine Learning Prediction Endpoints (FastAPI Backend)

#### `POST /api/v1/predict`
Calculates cardiovascular disease risk using clinical parameters.
- **Request Body**:
  ```json
  {
    "age": 58,
    "sex": 1,
    "chest_pain_type": 2,
    "resting_bp": 136,
    "cholesterol": 240,
    "fasting_blood_sugar": 0,
    "resting_ecg": 1,
    "max_heart_rate": 142,
    "exercise_angina": 0,
    "oldpeak": 1.4,
    "st_slope": 2,
    "ca": 0,
    "thal": 2,
    "model_type": "stacking"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "has_disease": true,
    "risk_probability": 0.842,
    "model_used": "Stacking Ensemble",
    "dataset": "Clinical (UCI + SATLOG + Hungarian + Switzerland)"
  }
  ```

#### `POST /api/v1/predict/ecg`
Analyzes 120 statistical 12-lead ECG features for rhythm abnormality classification.

#### `GET /api/v1/models`
Returns availability and benchmark metadata for all loaded ML models.

---

## 🛡️ Database Schema & Security

The database schema ([schema.prisma](prisma/schema.prisma)) includes:

- **`User`**: Manages credentials, roles (`patient`, `doctor`, `admin`), and relationships.
- **`PredictionRecord`**: Stores full clinical inputs, calculated probabilities, model used, and timestamps linked to user IDs.
- **`Dataset`**: Tracks uploaded training files, row counts, and pre-processing statuses.

### Security Highlights
- **Role-Based Access Control (RBAC)** enforced at the Next.js proxy and API layers (`src/proxy.ts` and `src/lib/rbac.ts`).
- Protected routes redirect unauthenticated or unauthorized users automatically to `/login`.
- Passwords are strictly hashed with **bcryptjs** with per-password salts.
- JWTs feature explicit expiration times and cryptographic signatures via `jose`.

---

## 🏗️ Build & Production Deployment

To build the project for production deployment:

```bash
# 1. Generate Prisma artifacts
npx prisma generate

# 2. Build Next.js bundle
npm run build

# 3. Start production server
npm run start
```

### Deployment

Follow [REALTIME.md](REALTIME.md). For the local Compose setup, supply `.env` and run `docker compose up --build`. Only loopback exposes the ML port. Production requires HTTPS, WSS and a trusted ingress.

## Troubleshooting & FAQ

If the backend fails startup, check ML_API_KEY and the required model files. If streaming fails, verify the browser URL at build time, the FastAPI allowed origins and proxy WebSocket support. Sign-in also requires a working database connection.


## 📜 License & Acknowledgments

This project is released under the **MIT License**.

### Datasets Acknowledgment
- **UCI Machine Learning Repository**: Heart Disease Dataset (Cleveland, Hungarian, Switzerland, Long Beach VA)
- **PhysioNet / PTB-XL**: Large 12-lead Electrocardiography Dataset
- **MIT-BIH Arrhythmia Database** & **Chapman ECG Study**

---

<p center>
  Made with ❤️ for Cardiovascular Health & Medical AI Research.
</p>

### Google sign-in

Create a Web application client in [Google Auth Platform](https://console.cloud.google.com/auth/clients). Register the exact callback `http://localhost:3000/api/auth/google/callback` for local development. For deployment register the public HTTPS origin with the same callback path.

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` and restart Next.js. For Docker Compose set these in the Compose environment and recreate the web container. Set `GOOGLE_APP_ORIGIN` to the public origin when using a reverse proxy. Keep credentials out of source control. If the consent screen is in testing, add the intended test users.

The button appears on both authentication pages. It activates when both credentials are present. Email-based sign-in supports verified Gmail and Google Workspace addresses. Other addresses can use email and password.
