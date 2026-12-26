import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import { credentials } from "@/lib/auth-flow";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import { limitIdentity, getClientIp } from "@/lib/rate-limit";
import { writeAuditLog } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request | NextRequest) {
  try {
    const ip = getClientIp(req);

    const parsed = credentials.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      await writeAuditLog({category:'auth',action:'LOGIN_FAILED',ipAddress:ip});
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }
    const { email, password } = parsed.data;
    const limit = await limitIdentity(req, "login", email, 15);
    if (limit) return limit;

    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      include: { patientProfile: true },
    });

    const valid = await bcrypt.compare(password, user?.password ?? "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy");
    if (!user?.isActive || !valid) {
      await writeAuditLog({
        userId: user?.id || null,
        action: "LOGIN_FAILED",
        category: "auth",
        details: "Failed sign-in attempt",
        ipAddress: ip,
      });
      return NextResponse.json({ error: "The email or password is incorrect." }, { status: 401 });
    }

    await writeAuditLog({
      userId: user.id,
      action: "LOGIN_SUCCESS",
      category: "auth",
      details: `Signed in (${user.role})`,
      ipAddress: ip,
    });

    let needsOnboarding = false;
    if (user.role === "patient") {
      if (!user.patientProfile || (!user.patientProfile.dateOfBirth && !user.patientProfile.age)) {
        needsOnboarding = true;
      }
    }

    const token = await signToken({
      tokenVersion: user.tokenVersion,
      id: user.id,
      email: user.email,
      role: user.role as "patient" | "doctor" | "management" | "admin",
    });

    const response = NextResponse.json({
      message: "Logged in successfully",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      needsOnboarding,
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",          // S7 — explicit, not browser-default
      maxAge: 60 * 60 * 24,     // 24 hours
      path: "/",
    });

    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[login] Error:", msg);
    return NextResponse.json(
      {
        error: "Unable to sign in right now. Please try again.",
      },
      { status: 500 }
    );
  }
}