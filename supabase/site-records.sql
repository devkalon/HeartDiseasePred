-- Apply using the Prisma database owner. The app uses server-side JWTs.
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $restrict$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['User','Administration','DoctorProfile','PatientProfile',
      'PredictionRecord','Appointment','ECGRecord','Dataset','AuditLog']
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', t);
  END LOOP;
END $restrict$;

CREATE SCHEMA IF NOT EXISTS cardio_private;
REVOKE ALL ON SCHEMA cardio_private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS cardio_private.preferences (
  user_id text REFERENCES public."User"(id) ON DELETE CASCADE,
  role text NOT NULL,
  settings jsonb NOT NULL CHECK (jsonb_typeof(settings) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);
CREATE TABLE IF NOT EXISTS cardio_private.departments (
  administration_id text REFERENCES public."Administration"(id) ON DELETE CASCADE,
  id text NOT NULL,
  details jsonb NOT NULL CHECK (jsonb_typeof(details) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (administration_id, id)
);
CREATE TABLE IF NOT EXISTS cardio_private.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  affiliation text,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cardio_private.ecg_files (
  record_id text PRIMARY KEY REFERENCES public."ECGRecord"(id) ON DELETE CASCADE,
  contents bytea NOT NULL CHECK (octet_length(contents) BETWEEN 1 AND 10485760)
);
ALTER TABLE cardio_private.preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardio_private.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardio_private.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardio_private.ecg_files ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA cardio_private FROM PUBLIC, anon, authenticated;
COMMIT;
