import { googleCallbackUrl, googleConfig } from "@/lib/google-oauth";
import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const config = googleConfig();
    const url = new URL(req.url);
    if (!config || url.searchParams.has("check")) {
      return NextResponse.json({ configured: !!config });
    }
    const { clientId } = config;
    const redirectUri = googleCallbackUrl(req.url).href;
    const state = randomBytes(32).toString("base64url");
    // Official Google OAuth 2.0 Authorization Endpoint
    const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    googleAuthUrl.searchParams.set("client_id", clientId);
    googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
    googleAuthUrl.searchParams.set("response_type", "code");
    googleAuthUrl.searchParams.set("scope", "openid email profile");
    googleAuthUrl.searchParams.set("prompt", "select_account");
    googleAuthUrl.searchParams.set("state", state);

    const response = NextResponse.json({
      configured: true,
      url: googleAuthUrl.toString(),
      redirectUri,
    });
    response.cookies.set("google_flow", JSON.stringify({ state, next: url.searchParams.get("next")?.slice(0, 256) }), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      maxAge: 600, path: "/api/auth/google/callback",
    });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (err) {
    console.error("[api/auth/google/url] Error:", err);
    return NextResponse.json(
      { error: "Failed to construct Google OAuth URL" },
      { status: 500 }
    );
  }
}
