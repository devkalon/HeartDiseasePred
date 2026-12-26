-- =============================================================================
-- CardioAI - Supabase PostgreSQL Schema & Patient Management
-- Historical reference only. For a new installation use the SQL files listed in REALTIME.md.
-- =============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Administration / Organization Table
CREATE TABLE IF NOT EXISTS "Administration" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL UNIQUE,
    "type" TEXT NOT NULL DEFAULT 'hospital',
    "address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "city" TEXT,
    "state" TEXT,
    "country" TEXT DEFAULT 'India',
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. User Table (All application users & credentials)
CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "email" TEXT NOT NULL UNIQUE,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'patient', -- 'patient', 'doctor', 'management', 'admin'
    "phone" TEXT,
    "avatar" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "administrationId" TEXT REFERENCES "Administration"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- 3. Doctor Profile Table
CREATE TABLE IF NOT EXISTS "DoctorProfile" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "userId" TEXT NOT NULL UNIQUE REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "administrationId" TEXT REFERENCES "Administration"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "specialization" TEXT NOT NULL DEFAULT 'Cardiologist',
    "licenseNumber" TEXT,
    "department" TEXT NOT NULL DEFAULT 'Cardiology',
    "experience" INTEGER NOT NULL DEFAULT 5,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 4.9,
    "availability" TEXT NOT NULL DEFAULT 'available',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Patient Profile Table (Clinical metrics & administration scoping)
CREATE TABLE IF NOT EXISTS "PatientProfile" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "userId" TEXT NOT NULL UNIQUE REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "administrationId" TEXT REFERENCES "Administration"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "assignedDoctorId" TEXT REFERENCES "DoctorProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "dateOfBirth" TIMESTAMP(3),
    "age" INTEGER,
    "gender" TEXT,
    "bloodGroup" TEXT,
    "height" DOUBLE PRECISION,
    "weight" DOUBLE PRECISION,
    "address" TEXT,
    "city" TEXT,
    "emergencyContact" TEXT,
    "emergencyPhone" TEXT,
    "medicalHistory" TEXT,
    "currentDiagnosis" TEXT,
    "healthScore" INTEGER NOT NULL DEFAULT 85,
    "riskLevel" TEXT NOT NULL DEFAULT 'low', -- 'low', 'medium', 'high', 'critical'
    "status" TEXT NOT NULL DEFAULT 'stable', -- 'stable', 'requires_attention', 'critical', 'good'
    "notes" TEXT,
    "lastSeen" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Prediction Record Table (ML Model Inferences & Clinical telemetry)
CREATE TABLE IF NOT EXISTS "PredictionRecord" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "patientProfileId" TEXT REFERENCES "PatientProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "age" INTEGER NOT NULL,
    "sex" INTEGER NOT NULL,
    "cp" INTEGER NOT NULL,
    "trestbps" INTEGER NOT NULL,
    "chol" INTEGER NOT NULL,
    "fbs" INTEGER NOT NULL,
    "restecg" INTEGER NOT NULL,
    "thalach" INTEGER NOT NULL,
    "exang" INTEGER NOT NULL,
    "oldpeak" DOUBLE PRECISION NOT NULL,
    "slope" INTEGER NOT NULL,
    "ca" INTEGER NOT NULL DEFAULT 0,
    "thal" INTEGER NOT NULL DEFAULT 0,
    "prediction" INTEGER NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "riskLevel" TEXT NOT NULL DEFAULT 'low',
    "modelUsed" TEXT NOT NULL DEFAULT 'stacking',
    "clinicalNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. Appointment Table
CREATE TABLE IF NOT EXISTS "Appointment" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "patientId" TEXT NOT NULL REFERENCES "PatientProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "doctorId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "administrationId" TEXT REFERENCES "Administration"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "date" TIMESTAMP(3) NOT NULL,
    "time" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'Routine Checkup',
    "status" TEXT NOT NULL DEFAULT 'scheduled',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. Audit Log Table
CREATE TABLE IF NOT EXISTS "AuditLog" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Datasets Table
CREATE TABLE IF NOT EXISTS "Dataset" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "rowCount" INTEGER NOT NULL DEFAULT 0,
    "isProcessed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS "idx_user_email" ON "User"("email");
CREATE INDEX IF NOT EXISTS "idx_user_role" ON "User"("role");
CREATE INDEX IF NOT EXISTS "idx_patient_admin" ON "PatientProfile"("administrationId");
CREATE INDEX IF NOT EXISTS "idx_patient_doctor" ON "PatientProfile"("assignedDoctorId");
CREATE INDEX IF NOT EXISTS "idx_patient_risk" ON "PatientProfile"("riskLevel");
CREATE INDEX IF NOT EXISTS "idx_prediction_user" ON "PredictionRecord"("userId");
CREATE INDEX IF NOT EXISTS "idx_prediction_created" ON "PredictionRecord"("createdAt" DESC);
