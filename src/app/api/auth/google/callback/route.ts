import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import crypto from "crypto";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const origin = url.origin;
  const redirectUri = `${origin}/api/auth/google/callback`;

  if (error) {
    console.error("[Google OAuth Callback] Error from Google:", error);
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent("Google authorization was cancelled or failed.")}`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent("Missing authorization code from Google.")}`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent("Google OAuth is not configured on the server.")}`);
  }

  try {
    // 1. Exchange authorization code for tokens with Google's OAuth2 token endpoint
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("[Google OAuth Callback] Token exchange failed:", tokenData);
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(tokenData.error_description || "Failed to exchange Google token.")}`
      );
    }

    // 2. Fetch authenticated user profile using access token
    const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const userInfo = await userInfoResponse.json();

    if (!userInfoResponse.ok || !userInfo.email) {
      console.error("[Google OAuth Callback] Failed to fetch userinfo:", userInfo);
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent("Failed to retrieve Google user profile.")}`
      );
    }

    const email = userInfo.email.trim().toLowerCase();
    const name = userInfo.name || userInfo.given_name || email.split("@")[0];
    const avatar = userInfo.picture || null;

    // 3. Find or create user in Postgres
    let user = await prisma.user.findUnique({
      where: { email },
      include: { patientProfile: true },
    });

    let needsOnboarding = false;

    if (!user) {
      const randomSecret = crypto.randomUUID() + crypto.randomBytes(16).toString("hex");
      const hashedPassword = await bcrypt.hash(randomSecret, 10);

      user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: "patient",
          avatar,
        },
        include: { patientProfile: true },
      });

      await prisma.patientProfile.create({
        data: {
          userId: user.id,
          healthScore: 85,
          riskLevel: "low",
          status: "stable",
        },
      });

      needsOnboarding = true;
    } else {
      if (!user.patientProfile) {
        await prisma.patientProfile.create({
          data: {
            userId: user.id,
            healthScore: 85,
            riskLevel: "low",
            status: "stable",
          },
        });
        needsOnboarding = true;
      } else if (!user.patientProfile.dateOfBirth && !user.patientProfile.age) {
        needsOnboarding = true;
      }
    }

    // 4. Sign JWT session token
    const token = await signToken({
      id: user.id,
      email: user.email,
      role: user.role as "patient" | "doctor" | "management" | "admin",
    });

    // 5. Target URL
    const destination = needsOnboarding
      ? `${origin}/patient/onboarding`
      : user.role === "doctor"
      ? `${origin}/doctor/dashboard`
      : user.role === "admin"
      ? `${origin}/admin/dashboard`
      : `${origin}/patient/dashboard`;

    const response = NextResponse.redirect(destination);

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("[Google OAuth Callback] Exception:", err);
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent("Internal server error during Google sign in.")}`
    );
  }
}
