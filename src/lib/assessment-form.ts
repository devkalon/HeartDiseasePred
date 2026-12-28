import type { Assessment } from "./dashboard-types";

export const initialForm = {
  age: "", gender: "", bloodPressure: "", cholesterol: "", bloodSugar: "normal",
  chestPain: "", restingEcg: "normal", maxHeartRate: "", exerciseAngina: "no",
  oldpeak: "", stSlope: "flat", ca: "", thal: "",
};

export function assessmentForm(patient: { age?: number | null; gender?: string | null }, r?: Assessment) {
  const gender = patient.gender?.toLowerCase() ?? "";
  if (!r) return {
    ...initialForm, age: String(patient.age ?? ""),
    gender: ["male", "female"].includes(gender) ? gender : "",
    restingEcg: "", stSlope: "", exerciseAngina: "", bloodSugar: "",
  };
  return {
    age: String(r.age), gender: ["female", "male"][r.sex] ?? "",
    bloodPressure: String(r.trestbps), cholesterol: String(r.chol),
    bloodSugar: ["normal", "high"][r.fbs] ?? "",
    chestPain: ["", "typical", "atypical", "non-anginal", "asymptomatic"][r.cp] ?? "",
    restingEcg: ["normal", "st-abnormal", "lv-hypertrophy"][r.restecg] ?? "",
    maxHeartRate: String(r.thalach), exerciseAngina: ["no", "yes"][r.exang] ?? "",
    oldpeak: String(r.oldpeak), stSlope: ["", "upsloping", "flat", "downsloping"][r.slope] ?? "",
    ca: String(r.ca), thal: r.thal ? String(r.thal) : "",
  };
}
