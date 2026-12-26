BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE public."ECGRecord" ADD COLUMN "aiRecommendation" text;
-- Historical signed notes are physician-authored. Never label those as AI output.
UPDATE public."ECGRecord" SET "aiRecommendation" = "clinicalNotes"
WHERE "reviewedAt" IS NULL AND "reviewedBy" IS NULL AND "clinicalNotes" IS NOT NULL;
COMMIT;
