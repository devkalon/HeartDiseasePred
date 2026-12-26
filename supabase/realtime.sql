BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE public."User" ADD COLUMN "tokenVersion" integer NOT NULL DEFAULT 0 CHECK ("tokenVersion" >= 0);
ALTER TABLE public."Appointment" ADD COLUMN revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0);
ALTER TABLE public."PredictionRecord" ADD COLUMN "reviewedAt" timestamp(3), ADD COLUMN "reviewedBy" text REFERENCES public."User"(id),
  ADD CHECK (("reviewedAt" IS NULL) = ("reviewedBy" IS NULL)),
  ADD CHECK (confidence BETWEEN 0 AND 1 AND age BETWEEN 1 AND 130 AND chol >= 0 AND trestbps >= 0 AND thalach >= 0);
ALTER TABLE public."ECGRecord" ADD COLUMN "reviewedAt" timestamp(3), ADD COLUMN "reviewedBy" text REFERENCES public."User"(id),
  ADD CHECK (("reviewedAt" IS NULL) = ("reviewedBy" IS NULL)), ADD CHECK (confidence BETWEEN 0 AND 100);
-- Normalize both existing AM/PM labels and 24-hour HTML inputs to minutes.
CREATE FUNCTION cardio_private.slot_minutes(label text) RETURNS integer LANGUAGE sql IMMUTABLE STRICT AS $$
  SELECT (CASE WHEN upper(trim(label)) ~ '(AM|PM)$'
    THEN split_part(trim(label),':',1)::integer % 12 + CASE WHEN upper(trim(label)) LIKE '%PM' THEN 12 ELSE 0 END
    ELSE split_part(trim(label),':',1)::integer END)*60 + left(split_part(trim(label),':',2),2)::integer
$$;
CREATE UNIQUE INDEX appointment_active_slot ON public."Appointment" ("doctorId", (date::date), cardio_private.slot_minutes(time)) WHERE status <> 'cancelled';
ALTER TABLE public."Appointment" ADD CHECK (cardio_private.slot_minutes(time) BETWEEN 0 AND 1439);
CREATE TABLE IF NOT EXISTS cardio_private.admin_clinical_permissions (
  id text PRIMARY KEY, admin_user_id text NOT NULL, patient_user_id text NOT NULL,
  reason text, granted_by text NOT NULL, expires_at timestamptz NOT NULL,
  revoked boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
-- Retain inactive historical entries for deleted users. Validate immediately on clean installations.
ALTER TABLE cardio_private.admin_clinical_permissions
  ADD FOREIGN KEY (admin_user_id) REFERENCES public."User"(id) ON DELETE CASCADE NOT VALID,
  ADD FOREIGN KEY (patient_user_id) REFERENCES public."User"(id) ON DELETE CASCADE NOT VALID,
  ADD FOREIGN KEY (granted_by) REFERENCES public."User"(id) ON DELETE CASCADE NOT VALID;
DO $validate$
DECLARE fk text;
BEGIN
 IF NOT EXISTS (SELECT FROM cardio_private.admin_clinical_permissions p
   WHERE NOT EXISTS (SELECT FROM public."User" WHERE id=p.admin_user_id)
      OR NOT EXISTS (SELECT FROM public."User" WHERE id=p.patient_user_id)
      OR NOT EXISTS (SELECT FROM public."User" WHERE id=p.granted_by)) THEN
   FOR fk IN SELECT conname FROM pg_constraint WHERE conrelid='cardio_private.admin_clinical_permissions'::regclass AND contype='f' LOOP
     EXECUTE format('ALTER TABLE cardio_private.admin_clinical_permissions VALIDATE CONSTRAINT %I',fk);
   END LOOP;
 END IF;
END $validate$;
CREATE INDEX clinical_grants ON cardio_private.admin_clinical_permissions(admin_user_id, patient_user_id, expires_at) WHERE NOT revoked;
CREATE TABLE cardio_private.messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sender_id text NOT NULL REFERENCES public."User"(id) ON DELETE CASCADE,
 receiver_id text NOT NULL REFERENCES public."User"(id) ON DELETE CASCADE,
 patient_profile_id text NOT NULL REFERENCES public."PatientProfile"(id) ON DELETE CASCADE,
 administration_id text NOT NULL REFERENCES public."Administration"(id) ON DELETE CASCADE,
 content text NOT NULL CHECK(length(trim(content)) BETWEEN 1 AND 2000),
 read_at timestamptz, created_at timestamptz NOT NULL DEFAULT clock_timestamp(), CHECK(sender_id <> receiver_id)
);
CREATE INDEX message_thread ON cardio_private.messages(patient_profile_id, created_at DESC);
CREATE INDEX unread_messages ON cardio_private.messages(receiver_id, sender_id) WHERE read_at IS NULL;
CREATE TABLE cardio_private.care_progress (
 user_id text REFERENCES public."User"(id) ON DELETE CASCADE, item text NOT NULL, completed boolean NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,item)
);
CREATE TABLE cardio_private.reset_tokens (
 digest text PRIMARY KEY, user_id text NOT NULL UNIQUE REFERENCES public."User"(id) ON DELETE CASCADE,
 version integer NOT NULL, expires_at timestamptz NOT NULL
);
CREATE TABLE cardio_private.rate_windows (key text PRIMARY KEY, hits bigint[] NOT NULL, expires_at timestamptz NOT NULL);
CREATE INDEX rate_expiration ON cardio_private.rate_windows(expires_at);
CREATE TABLE cardio_private.events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, kind text NOT NULL,
 patient_id text REFERENCES public."User"(id) ON DELETE CASCADE,
 doctor_id text REFERENCES public."User"(id) ON DELETE CASCADE,
 org_id text REFERENCES public."Administration"(id) ON DELETE CASCADE,
 recipient_id text REFERENCES public."User"(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(), delivered_at timestamptz
);
CREATE INDEX patient_events ON cardio_private.events(patient_id,id);
CREATE INDEX organization_events ON cardio_private.events(org_id,id);
DO $protect$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['admin_clinical_permissions','messages','care_progress','reset_tokens','rate_windows','events'] LOOP
   EXECUTE format('ALTER TABLE cardio_private.%I ENABLE ROW LEVEL SECURITY', t);
   EXECUTE format('REVOKE ALL ON cardio_private.%I FROM PUBLIC, anon, authenticated', t);
 END LOOP;
END $protect$;
COMMIT;
