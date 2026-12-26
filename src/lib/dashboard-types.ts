import type { PatientProfile, PredictionRecord, Appointment } from "@prisma/client";

export type Metrics = typeof import("./clinical-metrics").clinicalMetrics;
export type Summary = {
  patientCount: number; doctorCount: number; managementCount: number;
  lowRiskCount: number; mediumRiskCount: number; highRiskCount: number; totalPredictions: number;
};
export type AdminSummary = {
  users: { patients: number; doctors: number; administrators: number; management: number };
  predictions: { total: number; monthlyTrends: { month: string; predictions: number; highRisk: number }[] };
};
export type Health = {
  dbStatus: string; dbLatencyMs: number; mlLatencyMs: number;
  services: { name: string; details: string; uptime: string; status: string; latency: string }[];
  system: { platform: string; arch: string; cpuCount: number; totalMemoryGB: string; usedMemoryGB: string; memoryPercent: number };
};
export type Assessment = Omit<PredictionRecord, "createdAt"|"reviewedAt"> & { createdAt: string };
export type PatientRow = Pick<PatientProfile,"id"|"userId"|"age"|"gender"|"status"|"riskLevel"|"medicalHistory"|"currentDiagnosis"|"bloodGroup"> & {
  name: string; email: string; createdAt: string; healthScore: number; latestPrediction: Assessment | null;
};
export type Profile = {
  user: {id: string; name: string};
  patientProfile: PatientProfile & {assignedDoctor?: {user: {name: string}}};
  latestPrediction: Assessment | null;
};
export type Booking = Omit<Appointment,"date"> & {
  date: string;
  doctor?: {name: string; doctorProfile?: {department: string; specialization: string}};
  patient?: {user: {name: string}};
};
