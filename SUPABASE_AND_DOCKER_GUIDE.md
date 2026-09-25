# CardioAI: Docker & Supabase Patient Administration Guide

This guide explains how to connect your **Supabase PostgreSQL Database** and deploy the application using **Docker & Docker Compose** for managing patients, administration branches, and user clinical telemetry.

---

## 1. Supabase Database Connection

CardioAI is built to work seamlessly with Supabase PostgreSQL using Prisma ORM with `@prisma/adapter-pg` connection pooling and SSL encryption.

### Step 1.1: Retrieve Connection Strings from Supabase

1. Go to your **[Supabase Dashboard](https://supabase.com/dashboard)**.
2. Select your project and navigate to **Project Settings** -> **Database**.
3. Under **Connection string**, select **URI**:
   - **Transaction Pooler (Port 6543)**: Recommended for `DATABASE_URL`.
   - **Direct Session (Port 5432)**: Recommended for `DIRECT_URL`.

### Step 1.2: Configure `.env.local`

In `cardioai-app/.env.local`, set your credentials:

```env
# Supabase PostgreSQL Connection Strings
DATABASE_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[YOUR-REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[YOUR-REGION].pooler.supabase.com:5432/postgres"

# Optional Supabase API keys
NEXT_PUBLIC_SUPABASE_URL="https://[YOUR-PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOi..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOi..."

# Authentication & Security
JWT_SECRET="generate_a_secure_32_char_secret"
ML_API_URL="http://localhost:8000"
ML_API_KEY="generate_a_secure_ml_api_key"
```

### Step 1.3: Apply the Database Schema & Seed Data

You have two simple options to create the tables in Supabase:

#### Option A: Prisma CLI (Automatic)
```bash
# Push schema tables and indexes to Supabase
npm run db:push

# Seed demo administrations, doctors, and patients
npm run db:seed
```

#### Option B: Supabase Dashboard SQL Editor
1. In your Supabase dashboard, open the **SQL Editor**.
2. Copy and paste the contents of [`supabase/schema.sql`](file:///c:/Users/devKalon/Desktop/Kartik_MP/Project/cardioai-app/supabase/schema.sql).
3. Click **Run**. All tables (`Administration`, `User`, `PatientProfile`, `DoctorProfile`, `PredictionRecord`, `Appointment`, `AuditLog`) and indexes will be created.

---

## 2. Administration & Patient Data Management

The schema is architected to isolate and manage patients for each administration branch and individual user:

```
+---------------------------------------+
|             Administration            | (Hospitals, Clinics, Branches)
|  - id, name, code, city, status       |
+-------------------+-------------------+
                    |
      +-------------+-------------+
      v                           v
+---------------+          +---------------+
|     Users     |          | DoctorProfile |
| (Admin/Staff) |          | (Physicians)  |
+-------+-------+          +-------+-------+
        |                          |
        +-------------+------------+
                      v
            +--------------------+
            |   PatientProfile   |
            | - Clinical metrics |
            | - Diagnosis & Risk |
            | - Assigned Doctor  |
            | - AdministrationId |
            +---------+----------+
                      |
                      v
            +--------------------+
            |  PredictionRecord  |
            | - 11 features      |
            | - AI Confidence    |
            | - ML Model telemetry|
            +--------------------+
```

### Live Features & Interfaces:

1. **Patient Administration (`/admin/patients`)**:
   - Live roster connected to Supabase PostgreSQL.
   - Filter by risk level (*Low*, *Medium*, *High*, *Critical*) and clinical care status (*Stable*, *Requires Attention*, *Critical*, *Good*).
   - Real-time search across patients, diagnosis, and medical history.
   - **"Add Patient" Modal**: Register new patient accounts, assign to a specific Hospital/Administration branch, and select their attending cardiologist.
   - **Detail Modal**: View complete cardiovascular telemetry, latest AI risk assessments, blood pressure, cholesterol, and health score.

2. **System Users & Roles (`/admin/users`)**:
   - Manage accounts across `admin`, `doctor`, `management`, and `patient` roles.
   - Assign medical staff to administration branches.
   - Create and invite team members.

3. **Patient Telemetry & History (`/patient/history`)**:
   - Displays historical AI cardiovascular predictions and score trends stored in Supabase.

---

## 3. Docker & Docker Compose Deployment

The project includes an optimized multi-stage build for Next.js 16 (`standalone`) and a containerized Python ML microservice.

### Files Overview:
- [`Dockerfile`](file:///c:/Users/devKalon/Desktop/Kartik_MP/Project/cardioai-app/Dockerfile): Multi-stage Next.js standalone container (Node.js 20 Alpine).
- [`backend/Dockerfile`](file:///c:/Users/devKalon/Desktop/Kartik_MP/Project/cardioai-app/backend/Dockerfile): Python 3.11 Slim container with Scikit-Learn, XGBoost, and FastAPI healthcheck.
- [`docker-compose.yml`](file:///c:/Users/devKalon/Desktop/Kartik_MP/Project/cardioai-app/docker-compose.yml): Orchestrates web and backend microservices on an isolated bridge network.
- [`.env.docker`](file:///c:/Users/devKalon/Desktop/Kartik_MP/Project/cardioai-app/.env.docker): Pre-configured Docker environment template.

### Running with Docker:

1. Update `.env.docker` with your Supabase credentials:
   ```bash
   cp .env.docker .env
   ```

2. Build and launch all services:
   ```bash
   npm run docker:build
   npm run docker:up
   ```
   Or directly via Docker Compose:
   ```bash
   docker compose up --build -d
   ```

3. Access your services:
   - **CardioAI Web Application**: [http://localhost:3000](http://localhost:3000)
   - **FastAPI ML Service Health**: [http://localhost:8000/health](http://localhost:8000/health)
   - **FastAPI Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

4. Stopping containers:
   ```bash
   npm run docker:down
   ```
