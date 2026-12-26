/**
 * Normalizes ML_API_URL so Node.js on Windows does not hit IPv6 ::1 ECONNREFUSED
 * when Uvicorn is bound to 127.0.0.1:8000.
 */
export function getMlApiUrl(): string {
  const raw = process.env.ML_API_URL || "http://127.0.0.1:8000";
  return raw.replace(/^http:\/\/localhost(?=[:/]|$)/i, "http://127.0.0.1");
}
