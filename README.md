# CardioAI

CardioAI is a research and education web application for cardiovascular assessment. It connects a 13-input clinical risk model and ECG classifiers with patient records, clinician review, and appointments. A patient can run an assessment, share the saved result with their assigned doctor and see the doctor's signed notes in a printable report.

> **Medical disclaimer**
> Model scores are experimental estimates. A qualified clinician must interpret them alongside the full clinical history. Do not use CardioAI to diagnose disease, choose treatment, monitor emergencies or replace professional care. Use synthetic records for demonstrations. Clinical use requires independent validation, privacy review and operational safeguards.

[Local setup](#local-setup) · [Configuration](#configuration) · [Models](#models) · [API reference](#api-reference) · [Testing](#testing) · [Deployment](#deployment) · [Troubleshooting](#troubleshooting)

## What users can do

| Portal | Main workflows | Access boundary |
| --- | --- | --- |
| Patient | Complete onboarding, run assessments, view history, print reports, book, reschedule and cancel appointments | Own records and available slots with the assigned doctor |
| Doctor | Monitor alerts, review clinical and ECG results, sign reports, manage appointments and update assessments without replacing prior results | Active assigned patients in the same active organization |
| Management | Monitor capacity, view schedules and manage operational information | Organization-scoped data. The live feed contains aggregate counts. No clinical assessments or private message threads |
| Admin | Monitor services, inspect audit logs, manage accounts and control clinical access | Individual patient records require an explicit patient-specific grant. No doctor–patient messaging |

Public registration creates a patient account. A guest can try a clinical assessment without creating a patient record. When a session cookie is present, the server checks it before allowing an assessment. An expired session must be renewed.

The dashboard opens the latest saved result in a read-only dialog. Past Results uses the same view for older records. Starting a new assessment creates a separate record. Patient navigation no longer includes messages, care plans, score explanations or the assistant. The messaging and care APIs remain available to existing authorized clients.

Appointment dates use the clinic clock. Set `CLINIC_TIME_ZONE` on the web service to the clinic's IANA time zone (default Asia/Kolkata). Booking uses the six existing daily times, excluding elapsed and occupied slots. A doctor must be active, assigned and marked available. The database enforces exclusive booking.

### Example care workflow

1. A patient signs in, completes their profile and opens `/prediction`.
2. The patient submits clinical measurements, an ECG recording or both. The interface distinguishes a returned result from a successful database save.
3. A high-risk result or abnormal ECG can trigger an alert for the assigned doctor. Each dashboard retrieves the latest data through its own authorized API.
4. The doctor reviews the result, writes clinical notes and signs the record. ECG recommendations from the model remain separate from the doctor's notes.
5. The patient opens `/patient/reports` to review the attestation, print the report or save a PDF. Unperformed assessments are identified in the shared report.

## Architecture

```mermaid
flowchart LR
    B[Browser] -->|HTTPS and session cookie| W[Next.js app and API]
    W -->|Prisma and SQL| D[(PostgreSQL / Supabase)]
    W -->|HTTP with X-API-Key| M[FastAPI inference service]
    M --> C[Clinical and ECG models]
    W -->|Server-sent events| B
    B -->|WebSocket with short-lived ticket| M
    W -->|Optional OAuth| G[Google]
    W -->|Optional email after commit| R[Resend]
```

| Layer | Implementation | Source |
| --- | --- | --- |
| Web | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS | [Pages and APIs](src/app), [components](src/components) |
| Identity | Password authentication, signed JWT cookies, Google OAuth, role and assignment checks | [Authentication](src/lib/auth.ts), [authorization](src/lib/rbac.ts) |
| Persistence | PostgreSQL, Prisma 7, parameterized SQL and private tables | [Prisma schema](prisma/schema.prisma), [SQL scripts](supabase) |
| Inference | Python 3.11, FastAPI, scikit-learn, XGBoost, LightGBM and PyTorch | [API](backend/main.py), [model artifacts](backend/models) |
| Verification | Node tests, isolated PostgreSQL integration tests, Playwright and Python tests | [App tests](tests), [backend suite](backend/run_all_tests.py) |

### Data integrity and live updates

- **Sessions.** Protected routes check the user's current role, account status and token version. Password changes and account deactivation invalidate older sessions. See [RBAC](src/lib/rbac.ts).
- **Clinical writes.** The app performs inference before saving. Related database changes, audit entries and event records share a transaction. The [transaction helper](src/lib/atomic.ts) retries serialization conflicts. An appointment slot index and revision checks protect against conflicting bookings and stale changes.
- **Storage.** Prisma represents organizations, users, profiles, predictions, ECG records, appointments, datasets and audit logs. The `cardio_private` schema holds ECG file bytes, messages, permissions, care progress, events and other service data. A database backup must include both schemas.
- **Isolation.** The SQL setup enables row-level security on application tables and revokes direct access for Supabase public API roles. The app server enforces patient and organization boundaries. Browser clients use the Next.js API.
- **Streaming.** The [SSE route](src/app/api/realtime/events/route.ts) checks the session repeatedly, reads committed events roughly every two seconds for clinical clients and supports reconnects using `Last-Event-ID`. Admin sessions receive service status. The [ECG monitor](src/components/prediction/live-monitor.tsx) uses a separate WebSocket connection.
- **Delivery.** Email is optional and runs after commit. A failed delivery does not undo the clinical record. See [operations](#operations) for retries and retention.

## Local setup

Use Node.js 24 with npm, Python 3.11, Git and a disposable PostgreSQL database. The commands below use PowerShell from the repository root. Docker is an alternative for running the services.

### 1. Get the code and create configuration files

```powershell
git clone https://github.com/devkalon/HeartDiseasePred.git
cd HeartDiseasePred
Copy-Item .env.example .env.local
npm ci
```

Skip the clone and copy steps if you already have the project and an environment file. Generate two independent secrets by running this command twice.

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Edit `.env.local`. Replace the database credentials and both secret placeholders. Use URL-encoded credentials in connection strings.

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:5432/cardioai
DIRECT_URL=postgresql://USER:PASSWORD@127.0.0.1:5432/cardioai
JWT_SECRET=REPLACE_WITH_FIRST_GENERATED_SECRET
ML_API_KEY=REPLACE_WITH_SECOND_GENERATED_SECRET
ML_API_URL=http://127.0.0.1:8000
ALLOWED_ORIGINS=http://localhost:3000
NEXT_PUBLIC_ECG_WS_URL=ws://127.0.0.1:8000/ws/ecg
APP_URL=http://localhost:3000
GOOGLE_APP_ORIGIN=http://localhost:3000
TRUST_PROXY=false
```

### 2. Initialize an empty database

Create an empty database named `cardioai`. On a fresh local PostgreSQL cluster, create the roles `anon` and `authenticated` as non-login roles if missing. Supabase already provides them. Run the following statements only for missing roles using a PostgreSQL administrator.

```sql
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
```

Apply these scripts in order as the database owner. With `psql` installed, use the following commands, substituting the actual owner for `USER`. Stop on the first error.

```powershell
psql -h 127.0.0.1 -U USER -d cardioai -v ON_ERROR_STOP=1 -f supabase/baseline.sql
psql -h 127.0.0.1 -U USER -d cardioai -v ON_ERROR_STOP=1 -f supabase/site-records.sql
psql -h 127.0.0.1 -U USER -d cardioai -v ON_ERROR_STOP=1 -f supabase/realtime.sql
psql -h 127.0.0.1 -U USER -d cardioai -v ON_ERROR_STOP=1 -f supabase/ecg-recommendation.sql
npx prisma generate
```

**For an existing database**, check which migrations are already applied and back up the database before applying missing changes. Skip the baseline on an existing installation. Avoid `prisma db push` because the Prisma schema omits private tables and custom constraints. The older `supabase/schema.sql` is historical.

### 3. Start FastAPI

```powershell
py -3.11 -m venv backend/venv
backend/venv/Scripts/python.exe -m pip install -r backend/requirements.txt
backend/venv/Scripts/python.exe -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
```

On Linux or macOS, create the environment with `python3.11 -m venv backend/venv` and use `backend/venv/bin/python`. The checked-in models support inference without downloading training datasets. Only load model artifacts from a trusted source.

Open [the health endpoint](http://127.0.0.1:8000/health). Expect `{"status":"ok","models_loaded":true}`. Startup runs a synthetic clinical prediction before accepting requests.

### 4. Start Next.js in a second terminal

```powershell
npm run dev
```

Open [localhost:3000](http://localhost:3000). Register a synthetic patient or use the local seed below. The [FastAPI interactive API](http://127.0.0.1:8000/docs) lists backend request schemas.

### Optional local accounts

For a disposable loopback database only, set `LOCAL_SEED_PASSWORD` in `.env.local` to a unique password of at least 12 characters and at most 72 bytes. Run the seed script with the local environment file.

```powershell
npx tsx --env-file=.env.local prisma/seed.ts
```

The [seed script](prisma/seed.ts) includes `patient@cardioai.com`, `doctor@cardioai.com`, `management@cardioai.com` and `admin@cardioai.com`. Keep email delivery disabled during local demonstrations. Never seed a shared deployment with these accounts.

## Configuration

Start from [`.env.example`](.env.example). Next.js and FastAPI read the root `.env.local` for local development. Compose uses `.env` for substitution. Configure each cloud service in its own environment settings. Keep credentials out of Git, browser code and logs.

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Next.js and database jobs | Runtime PostgreSQL connection. A Supabase transaction pooler URL can be used here |
| `DIRECT_URL` | Prisma tooling | Direct or session connection for schema operations |
| `JWT_SECRET` | Next.js | Signing secret of at least 32 characters |
| `ML_API_KEY` | Next.js and FastAPI | Identical private value for service authentication and ECG tickets |
| `ML_API_URL` | Next.js | FastAPI origin without a trailing slash or `/api/v1` |
| `ALLOWED_ORIGINS` | FastAPI | Comma-separated exact browser origins, including protocol and port where applicable |
| `NEXT_PUBLIC_ECG_WS_URL` | Next.js build | Public browser WebSocket URL ending in `/ws/ecg`. Rebuild after changing it |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_APP_ORIGIN` | Next.js | Optional Google sign-in credentials and canonical website origin |
| `APP_URL`, `RESEND_API_KEY`, `EMAIL_FROM` | Next.js and mail jobs | Canonical web origin, Resend API key and verified sender. Recovery emails require working delivery |
| `TRUST_PROXY` | Next.js | Enable only when a trusted proxy replaces the incoming forwarded client IP |
| `RETRY_NOTIFICATIONS` | Private maintenance job | Set to `true` to retry pending alerts and confirmations |

### Google sign-in

In [Google Auth Platform](https://console.cloud.google.com/auth/clients), edit the Web application client matching `GOOGLE_CLIENT_ID`. Register both the origin and the complete callback for each environment you actually use.

| Environment | Authorized JavaScript origin | Authorized redirect URI |
| --- | --- | --- |
| Local | `http://localhost:3000` | `http://localhost:3000/api/auth/google/callback` |
| Deployment example | `https://cardioai-ml.vercel.app` | `https://cardioai-ml.vercel.app/api/auth/google/callback` |

Set `GOOGLE_APP_ORIGIN` to the corresponding origin. Restart or redeploy the web app after changing environment variables. If the consent screen is in testing, add the intended test users. To debug a mismatch, inspect only the `redirectUri` field from `/api/auth/google/url`. Keep the full authorization URL and state private.

## Models

### Clinical assessment

The [clinical endpoint](backend/main.py) validates 13 values, constructs a named feature row, applies the saved imputer and scaler, then obtains a class and positive-class probability. The default `stacking` model combines estimators. The API also supports `lr`, `rf`, `xgb` and `lgbm`.

| Input | API field | Accepted values |
| --- | --- | --- |
| Age in years | `age` | 18–120 |
| Sex encoding | `sex` | 0 or 1 |
| Chest pain type | `chest_pain_type` | 1–4 |
| Resting blood pressure | `resting_bp` | 60–260 mmHg |
| Total cholesterol | `cholesterol` | 80–700 mg/dL |
| Fasting blood sugar above 120 mg/dL | `fasting_blood_sugar` | 0 or 1 |
| Resting ECG category | `resting_ecg` | 0–2 |
| Maximum heart rate | `max_heart_rate` | 50–230 bpm |
| Exercise-induced angina | `exercise_angina` | 0 or 1 |
| ST depression | `oldpeak` | Finite number from −3 to 10 |
| ST slope | `st_slope` | 1–3 |
| Major vessels | `ca` | 0–3 |
| Thalassemia category | `thal` | 1–3 |

The server assigns the display tiers low below 0.35, medium from 0.35, high from 0.60 and critical from 0.80. These are application thresholds. The score estimates the model's positive class and has no defined future time horizon. Input ranges are validation rules, not clinical reference ranges.

The [explanation module](backend/explanation.py) computes exact single-reference Shapley contributions across the 13 features. The baseline is the model output for a zero vector in scaled space. The baseline plus the contributions reconstructs the probability within numerical tolerance. A contribution describes model behavior and cannot establish causation.

### ECG analysis and recorded benchmarks

| Model | Evaluation in the repository | Limitations |
| --- | --- | --- |
| [Clinical stacking ensemble](backend/models/metrics.json) | 80.33% accuracy and 0.8929 ROC AUC on the internal test split | 302 unique rows after deduplication of 1,025 rows. Results depend on the cohort and split |
| [12-lead ResNet](backend/models/ecg/model1_12lead_metrics.json) | Seven classes, 304 test records and 0.9225 macro AUC | Hypertrophy recall was 0.25 despite the higher overall AUC |
| [Wearable and Holter CNN](backend/models/ecg/model2_mitbih_metrics.json) | 62.73% accuracy across N, S, V, F and Q beat classes | Simulation and replay only. Unsuitable for emergency monitoring |
| [Unified binary ECG classifier](backend/models/ecg_unified/metrics.json) | Separate normal/abnormal evaluation | Its output and evaluation differ from the seven-class and beat models |

The live monitor accepts simulated samples or replays 128-sample beat windows. It displays a rolling trace, counts beats and highlights consecutive abnormal classifications. Direct hardware pairing is outside this implementation.

The [PTB label builder](backend/ptb_labels.py) maps the admission reason in PhysioNet headers to 368 myocardial infarction records and 80 controls. It excludes 101 other records. The 12-lead trainer groups PTB Diagnostic records by patient. The binary training workflow uses one PTB record per patient and groups MIT-BIH beats by recording for its holdout and outer cross-validation splits. See the [label index](backend/ptb_labels.json) and [training code](backend/train_ecg_unified.py).

## API reference

Browser requests use the Next.js origin. The server reads the session cookie and applies authorization before accessing patient records. FastAPI uses a separate service credential.

| Next.js endpoint | Purpose |
| --- | --- |
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` | Create a patient account, sign in and sign out |
| `GET /api/auth/me`, `POST /api/auth/recovery`, `PATCH /api/auth/recovery` | Check the session, request a reset and change a password |
| `POST /api/predictions`, `POST /api/predictions/ecg` | Run clinical or ECG inference and save when authorized |
| `GET /api/patient/history`, `GET /api/doctor/reports` | Retrieve scoped clinical and ECG reports |
| `PATCH /api/doctor/reports/[id]/review` | Sign an assigned patient's assessment |
| `GET/POST/PATCH /api/appointments` | List, book or update appointments |
| `GET/PATCH /api/patient/recommendations` | Retrieve prioritized care items and update completion |
| `GET /api/management/appointments` | Organization schedule with operational fields |
| `GET /api/realtime/events` | Authenticated server-sent event stream |
| `GET/POST /api/messages`, `PATCH /api/messages/read` | List contacts, read a thread using `peerId`, send a message or mark received IDs as read |
| `GET /api/admin/logs`, `GET /api/admin/users`, `PATCH /api/admin/users/[id]` | Inspect audit activity and manage account status |
| `GET/POST/DELETE /api/admin/clinical-access` | Inspect, grant or revoke clinical permissions |

### Try a synthetic assessment

With both services running, use PowerShell to exercise the guest flow. This also checks the Next.js connection to FastAPI. The request needs a configured database for rate limiting.

```powershell
$body = @{
  age = 51; sex = 0; chest_pain_type = 2; resting_bp = 125
  cholesterol = 199; fasting_blood_sugar = 0; resting_ecg = 0
  max_heart_rate = 145; exercise_angina = 0; oldpeak = 1.0
  st_slope = 2; ca = 0; thal = 1; model_type = "stacking"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/predictions" -ContentType "application/json" -Body $body
```

Check `savedToDatabase` before treating a response as saved. For a guest this should be false. A signed-in save failure may return a prediction with `saveFailed` set to true.

### FastAPI service

The server sends `X-API-Key` to the protected HTTP routes. Keep this key out of browser requests.

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Check model readiness |
| `POST /api/v1/predict` | Score the 13 clinical inputs |
| `POST /api/v1/predict/ecg` | Run the unified ECG classifier |
| `POST /api/v1/predict/ecg/file` | Analyze CSV, MAT, TXT or TSV ECG uploads up to 10 MB |
| `POST /api/v1/predict/ecg/signal`, `POST /api/v1/predict/ecg/beat` | Analyze a 12-lead signal or a single beat |
| `GET /api/v1/models`, `GET /api/v1/ecg/metrics`, `GET /api/v1/ecg/samples` | Read model metadata, evaluation results and sample inputs |
| `WS /ws/ecg` | Send a ticket from `POST /api/predictions/ecg/ticket`, then JSON frames containing a `beat_waveform` array of 128 finite numbers |

The WebSocket returns `beat_class`, `confidence`, `is_abnormal` and `beat_points`. Renew the short-lived ticket when the server requests renewal.

## Testing

### Web and backend checks

```powershell
npm run check
backend/venv/Scripts/python.exe -X utf8 backend/run_all_tests.py
backend/venv/Scripts/python.exe -X utf8 backend/test_regressions.py
backend/venv/Scripts/python.exe -X utf8 backend/test_security_and_validation.py
```

`npm run check` runs strict ESLint, TypeScript, unit tests and a Next.js production build. Run the Python suites separately for model loading, ECG processing, attribution, input validation, authentication and concurrent prediction checks. The FastAPI TestClient suite also needs `httpx` in the test environment. If missing, install it with `backend/venv/Scripts/python.exe -m pip install httpx`.

### PostgreSQL integration tests

Use a disposable database initialized with all four SQL scripts. The test fixture requires `127.0.0.1` in the database URL. Set both database URLs in the test shell and disable email delivery. These tests create and remove synthetic users and records.

```powershell
$env:DATABASE_URL = "postgresql://USER:PASSWORD@127.0.0.1:5432/cardioai_test"
$env:DIRECT_URL = $env:DATABASE_URL
$env:JWT_SECRET = node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
$env:RESEND_API_KEY = ""
npm run test:db
```

[RBAC tests](tests/rbac.test.ts) cover account status, session revocation and cross-role access. [Transaction tests](tests/acid.test.ts) exercise rollback, notification behavior and concurrent appointment changes.

### Playwright

The [browser workflow](tests/e2e/clinical.spec.ts) uses two signed-in sessions. Use the same isolated database, JWT secret and ML key in every test terminal. Disable email in the test configuration. Configure the following values before building.

```dotenv
APP_URL=http://127.0.0.1:3107
ALLOWED_ORIGINS=http://127.0.0.1:3107
ML_API_URL=http://127.0.0.1:8107
NEXT_PUBLIC_ECG_WS_URL=ws://127.0.0.1:8107/ws/ecg
```

1. Start FastAPI using the local command with `--port 8107`.
2. Run `npm run build`, then `npm run start -- -H 127.0.0.1 -p 3107` in another terminal.
3. Install Chromium once with `npx playwright install chromium`, then run `npm run test:e2e` from a third terminal.
4. Restore the intended deployment configuration and rebuild before serving users.

## Deployment

### Vercel, Render and Supabase

The two services build independently from the same repository. The following settings describe the project's split deployment. Substitute your own hostnames when deploying a fork.

| Setting | Next.js on Vercel | FastAPI on Render |
| --- | --- | --- |
| Root | Repository root | `backend` |
| Build | `npx prisma generate && npm run build` | Docker with `./Dockerfile` relative to the backend root |
| Example origin | `https://cardioai-ml.vercel.app` | `https://cardioai-ml.onrender.com` |
| Service address | Set `ML_API_URL` to the Render origin | Container listens on port `8000`. Use `/health` for readiness |
| Live ECG | Set `NEXT_PUBLIC_ECG_WS_URL=wss://cardioai-ml.onrender.com/ws/ecg` before building | Set `ALLOWED_ORIGINS=https://cardioai-ml.vercel.app` |

1. Prepare the database and set the pooled `DATABASE_URL` on the web service. Keep database credentials off the ML service.
2. Configure the identical private `ML_API_KEY` on both services. Deploy the backend and confirm the startup check passes.
3. Set the remaining web environment variables, including a strong `JWT_SECRET`, the canonical origin and any OAuth credentials. Register the Google callback and deploy Next.js.
4. Test the health endpoint, a synthetic assessment and an authenticated save. Confirm that a different patient cannot retrieve the saved report. Verify messaging, report sign-off, live ECG and stream reconnects.
5. Check host memory, startup latency, upload limits and request timeouts under realistic load. A sleeping backend may take longer than the clinical route's 15-second fetch timeout. The ability to serve the login page alone does not establish inference readiness.

### Docker Compose

The [Compose configuration](docker-compose.yml) starts the web and ML services. Provide a separate reachable PostgreSQL database. A loopback address inside a container refers to that container. Set production values in a private `.env` file and configure the browser-facing WebSocket address before building.

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 backend
```

The web container reaches FastAPI at `http://backend:8000`. The supplied web port mapping publishes port 3000. When using a reverse proxy on the same host, bind it to `127.0.0.1:3000:3000` and expose HTTPS through the proxy. Forward `/ws/ecg` with WebSocket upgrades to the backend. Disable response buffering and caching for `/api/realtime/events`.

### Operations

Schedule `npm run maintenance` in a private job with database access and `tsx` available. With email configured and retries enabled, run it every five minutes.

- The [maintenance script](scripts/maintenance.ts) retries up to 100 pending appointment and clinician alert events per run, covering events between two minutes and 12 hours old. Password reset links are excluded from background retries.
- It clears expired rate windows and reset tokens. It removes event metadata older than 30 days while retaining undelivered appointment, risk and abnormal ECG events. It leaves audit logs, messages and clinical records intact.
- Check for historical permission rows referencing deleted accounts before validating outstanding foreign keys. Review retention requirements before changing those records.
- Load-test the database pool with concurrent SSE connections. Verify backups and restore procedures before handling sensitive data.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Google `redirect_uri_mismatch` | Compare `redirectUri` from the deployed app with the exact authorized callback for the matching OAuth client. Check the protocol, hostname, port and trailing slash |
| FastAPI returns 401 on `/api/v1/predict` | Check that the web and ML deployments use the same private `ML_API_KEY`. Redeploy both after rotation |
| `SimpleImputer` missing `_fill_dtype` | The saved model uses scikit-learn 1.4.2. Rebuild from [backend/requirements.txt](backend/requirements.txt) with the previous build cache cleared. Verify a full prediction before changing model dependencies |
| Web API returns 502 | Inspect the upstream HTTP status in the assessment error and the corresponding backend logs. The web route maps multiple upstream failures to 502 |
| Backend unreachable or timed out | Check `ML_API_URL`, port, startup logs, memory usage and `/health`. Check whether a cold start exceeds the request timeout |
| Result appears but history is empty | Check the signed-in identity, assignment, `savedToDatabase`, `saveFailed`, database connectivity and applied SQL scripts |
| Dashboard updates stall | Check the SSE connection, login status, proxy buffering and host function duration |
| ECG stream disconnects | Confirm the browser origin, `wss://` URL, WebSocket upgrades and ticket renewal. Rebuild Next.js after changing its public URL |
| Password reset email never arrives | Check the canonical `APP_URL`, provider key and verified sender. Use a controlled test inbox |

## Data sources and license

The model workflows reference the UCI Heart Disease data, PTB-XL, [PTB Diagnostic](https://physionet.org/content/ptbdb/1.0.0/), Chapman ECG and MIT-BIH Arrhythmia datasets. Review the original dataset terms before downloading, training or redistributing artifacts. Training data and local exports are excluded from Git.

The project documentation identifies the application code as MIT-licensed. A standalone license file is absent from this checkout. Confirm the copyright holder and include the full license text before redistribution. Third-party dependencies, datasets and model artifacts may have separate terms.
