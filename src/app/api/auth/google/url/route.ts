import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    const url = new URL(req.url);
    const origin = url.origin;
    const redirectUri = `${origin}/api/auth/google/callback`;

    if (!clientId || !clientSecret || clientId.includes("YOUR_") || clientSecret.includes("YOUR_")) {
      return NextResponse.json({
        configured: false,
        message: "Google OAuth2 credentials are not configured in .env.local",
        requiredEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
        redirectUri,
      });
    }

    // Generate secure state
    const state = Math.random().toString(36).substring(2) + Date.now().toString(36);

    // Official Google OAuth 2.0 Authorization Endpoint
    const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    googleAuthUrl.searchParams.set("client_id", clientId);
    googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
    googleAuthUrl.searchParams.set("response_type", "code");
    googleAuthUrl.searchParams.set("scope", "openid email profile");
    googleAuthUrl.searchParams.set("access_type", "offline");
    googleAuthUrl.searchParams.set("prompt", "select_account consent");
    googleAuthUrl.searchParams.set("state", state);

    return NextResponse.json({
      configured: true,
      url: googleAuthUrl.toString(),
      redirectUri,
    });
  } catch (err) {
    console.error("[api/auth/google/url] Error:", err);
    return NextResponse.json(
      { error: "Failed to construct Google OAuth URL" },
      { status: 500 }
    );
  }
}
