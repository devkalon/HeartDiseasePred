// Server-only configuration. Send only the availability flag to the UI.
export function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret || clientId.includes("YOUR_") || clientSecret.includes("YOUR_")) return null;
  return { clientId, clientSecret };
}

export function googleCallbackUrl(requestUrl: string) {
  const origin = process.env.GOOGLE_APP_ORIGIN?.trim() || requestUrl;
  return new URL("/api/auth/google/callback", origin);
}
