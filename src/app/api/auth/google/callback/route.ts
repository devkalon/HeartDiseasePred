import { serial } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { googleCallbackUrl, googleConfig } from "@/lib/google-oauth";
import { destination } from "@/lib/auth-flow";
import { NextRequest, NextResponse } from "next/server";

import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import crypto from "crypto";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const { origin, href: redirectUri } = googleCallbackUrl(req.url);

  function redirect(path: string) {
    const result = NextResponse.redirect(new URL(path, origin));
    result.cookies.set("google_flow", "", { maxAge: 0, path: "/api/auth/google/callback" });
    return result;
  }
  const failure = "/login?error=google";
  async function denied() {
    await writeAuditLog({ action: "GOOGLE_FAILURE", category: "auth" });
    return redirect(failure);
  }
  const config = googleConfig();
  if (error || !code || !config) return denied();
  const { clientId, clientSecret } = config;

  try {
    const flow = JSON.parse(req.cookies.get("google_flow")?.value || "{}");
    if (!flow.state || flow.state !== url.searchParams.get("state")) return denied();
    // 1. Exchange authorization code for tokens with Google's OAuth2 token endpoint
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      signal: AbortSignal.timeout(10000),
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
      return denied();
    }

    // 2. Fetch authenticated user profile using access token
    const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const userInfo = await userInfoResponse.json();

    if (!userInfoResponse.ok || !userInfo.email || userInfo.email_verified !== true) {
      return denied();
    }

    const email = userInfo.email.trim().toLowerCase();
    // Email-based matching is only safe where Google controls the address.
    if (!email.endsWith("@gmail.com") && !userInfo.hd) return denied();
    const name = userInfo.name || userInfo.given_name || email.split("@")[0];
    const avatar = userInfo.picture || null;

    // 3. Find or create user in Postgres
    const user = await serial(async tx => {
      let user = await tx.user.findFirst({
        where: { email: { equals: email, mode: "insensitive" } },
        include: { patientProfile: true },
      });


      if (!user) {
        const randomSecret = crypto.randomUUID() + crypto.randomBytes(16).toString("hex");
        const hashedPassword = await bcrypt.hash(randomSecret, 10);

        user = await tx.user.create({
          data: {
            name,
            email,
            password: hashedPassword,
            role: "patient",
            avatar,
            patientProfile: { create: {} },
          },
          include: { patientProfile: true },
        });

      }
      await writeAuditLog({ userId: user.id, category: "auth", action: user.isActive ? "GOOGLE_LOGIN" : "GOOGLE_FAILURE" }, tx);
      return user;
    });
    if (!user.isActive) return redirect(failure);
    const needsOnboarding = !user.patientProfile?.dateOfBirth && !user.patientProfile?.age;

    // 4. Sign JWT session token
    const token = await signToken({
      tokenVersion: user.tokenVersion,
      id: user.id,
      email: user.email,
      role: user.role as "patient" | "doctor" | "management" | "admin",
    });

    const response = redirect(destination(user.role, needsOnboarding, flow.next));
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;
  } catch {
    return denied();
  }
}
