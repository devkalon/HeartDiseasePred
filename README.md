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
[![Accuracy](https://img.shields.io/badge/ML_Accuracy-94.54%25-brightgreen?style=for-the-badge)](#machine-learning--ai-architecture)

---

## 📋 Table of Contents

- [Executive Summary & Capabilities](#-executive-summary--capabilities)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Key Features & Role-Based Portals](#-key-features--role-based-portals)
- [Demo Credentials](#-demo-credentials)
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

1. **Multi-Parametric Clinical Prediction**: Evaluates 11–13 patient biomarkers (e.g., ST depression, serum cholesterol, resting blood pressure, max heart rate) through trained ML classifiers achieving up to **94.54% accuracy**.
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
| **🩺 Patient Portal** | View risk prediction history, access SHAP explainability graphs, generate PDF reports, consult the RAG AI Assistant, manage appointments & profile settings. |
| **👨‍⚕️ Doctor Portal** | Review assigned patient queues, analyze clinical parameter breakdowns, validate AI predictions, leave clinical notes, issue diagnostic reports. |
| **🏥 Hospital Management**| Hospital analytics overview, department productivity monitoring, staff & doctor directory, appointment schedules, inventory & billing overview. |
| **⚙️ Admin Portal** | System user management (CRUD), AI model accuracy tracking & re-training status, dataset management, system server logs, operational metrics. |

---

## 🔐 Demo Credentials

Quickly test the platform by logging in with pre-configured accounts:

| Role | Email Address | Password | Default Dashboard |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@cardioai.com` | `demo1234` | `/patient/dashboard` |
| **Doctor** | `doctor@cardioai.com` | `demo1234` | `/doctor/dashboard` |
| **Management** | `management@cardioai.com` | `demo1234` | `/management/dashboard` |
| **Administrator** | `admin@cardioai.com` | `demo1234` | `/admin/dashboard` |

> *Note: Credentials can also be autofilled on the [Login Page](/login) with one click.*

---

## 📊 Machine Learning & AI Architecture

### 1. Clinical Parameter Model
Evaluates patient biomarker data across 11 key parameters:
- **Parameters**: Age, Sex, Chest Pain Type (1-4), Resting BP, Serum Cholesterol, Fasting Blood Sugar, Resting ECG, Max Heart Rate, Exercise Induced Angina, ST Oldpeak, ST Slope.
- **Combined Training Dataset**: Aggregated Cleveland, Hungarian, Switzerland, Long Beach VA, and SATLOG datasets (1,190+ instances).
- **Benchmark Performance**:

| Model | Accuracy | Precision | Recall | F1-Score |
| :--- | :---: | :---: | :---: | :---: |
| **Random Forest** | **94.54%** | 94.20% | 95.10% | 0.946 |
| **XGBoost** | 92.85% | 92.10% | 93.40% | 0.927 |
| **LightGBM** | 93.20% | 92.80% | 93.90% | 0.933 |
| **Stacking Ensemble (Production)** | **94.54%** | **94.50%** | **95.20%** | **0.948** |

### 2. Unified 12-Lead ECG Model
- **Features**: 120 extracted statistical signal features (10 stats × 12 leads).
- **Datasets**: Combined PTB-XL, MIT-BIH Arrhythmia, and Chapman University ECG Datasets.
- **Classification**: Binary rhythm detection (Normal ECG vs Abnormal ECG).
- **Accuracy**: **82.08%** (Balanced cross-validation, 1.65% overfit margin).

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

Ensure you have the following installed on your machine:
- **Node.js**: `v18.17.0` or higher (Recommended: `v20+`)
- **npm**: `v9+` (or `pnpm`/`yarn`/`bun`)
- **Python**: `v3.10` or higher
- **Git**: For version control

### Environment Variables (`.env`)

Create or update the `.env` file in the root directory:

```env
# Database connection string (PostgreSQL for Prod, SQLite for Dev)
DATABASE_URL="file:./dev.db"

# JWT Secret Key for authentication signing
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# Python FastAPI backend endpoint URL
NEXT_PUBLIC_API_URL="http://localhost:8000/api/v1"
```

---

## 🚀 Installation & Quick Start Guide

### Step 1: Clone the Repository
```bash
git clone https://github.com/your-username/cardioai-app.git
cd cardioai-app
```

### Step 2: Setup & Install Next.js Frontend
```bash
# Install Node.js dependencies
npm install

# Generate Prisma Client
npx prisma generate

# Run database migrations / push schema
npx prisma db push
```

### Step 3: Setup Python Machine Learning Microservice
```bash
# Navigate to backend directory
cd backend

# Create a Python virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install Python requirements
pip install -r requirements.txt

# (Optional) Train/Re-generate ML models if .pkl files are missing
python train.py
python train_ecg_unified.py

# Return to root directory
cd ..
```

---

## 🏃 Running the Application

To run the complete system, start both the **FastAPI Backend** and **Next.js Frontend**.

### 1. Launch FastAPI Backend Service (Port 8000)
```bash
# In terminal 1 (with virtual environment activated):
cd backend
uvicorn main:app --reload --port 8000
```
*API interactive documentation will be available at: `http://localhost:8000/docs`*

### 2. Launch Next.js Frontend Server (Port 3000)
```bash
# In terminal 2:
npm run dev
```
*Open your browser and navigate to: `http://localhost:3000`*

---

## 📡 RESTful API Reference

### 1. Authentication Endpoints (Next.js API)

#### `POST /api/auth/login`
Authenticates user against database, returns user details, and attaches `token` in an `httpOnly` secure cookie.
- **Request Body**:
  ```json
  {
    "email": "doctor@cardioai.com",
    "password": "demo1234"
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
Registers a new user in the system with optional role assignment (`patient`, `doctor`, `admin`).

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

The database schema ([schema.prisma](file:///c:/Users/devKalon/Desktop/Kartik_MP/Project/cardioai-app/prisma/schema.prisma)) includes:

- **`User`**: Manages credentials, roles (`patient`, `doctor`, `admin`), and relationships.
- **`PredictionRecord`**: Stores full clinical inputs, calculated probabilities, model used, and timestamps linked to user IDs.
- **`Dataset`**: Tracks uploaded training files, row counts, and pre-processing statuses.

### Security Highlights
- **Role-Based Access Control (RBAC)** enforced at the Next.js Edge Middleware layer (`src/middleware.ts`).
- Protected routes redirect unauthenticated or unauthorized users automatically to `/login`.
- Passwords are strictly hashed with **bcryptjs** (10 salt rounds).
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

### Deploying Frontend to Vercel
The Next.js frontend can be deployed directly to Vercel:
1. Connect your GitHub repository to Vercel.
2. Set Environment Variables: `JWT_SECRET`, `DATABASE_URL`, and `NEXT_PUBLIC_API_URL`.
3. Deploy.

### Deploying Backend to Render / Railway / AWS EC2
Deploy the `backend/` directory as a Python web service:
- Start command: `uvicorn main:app --host 0.0.0.0 --port 8000`

---

## ❓ Troubleshooting & FAQ

<details>
<summary><b>Q: Clicking "Sign In" gives invalid credentials or demo login doesn't redirect?</b></summary>
<p>Make sure you have seeded or registered the user in your database. If using demo credentials, register an account with that email on <code>/register</code> first, or check that your <code>.env</code> file has a valid <code>JWT_SECRET</code>.</p>
</details>

<details>
<summary><b>Q: Prediction form returns "Clinical models not loaded"?</b></summary>
<p>Ensure the Python FastAPI service is running on <code>http://localhost:8000</code> and that the <code>.pkl</code> model files exist in <code>backend/models/</code>. If missing, run <code>python backend/train.py</code> to train the models.</p>
</details>

<details>
<summary><b>Q: CORS error when calling backend from frontend?</b></summary>
<p>FastAPI has CORS middleware configured in <code>backend/main.py</code> for <code>allow_origins=["*"]</code>. Ensure your FastAPI service is running on port 8000 as expected.</p>
</details>

---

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
