import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { patientProfile: true },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Always compare the bcrypt hash — no plaintext bypass (S2)
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    let needsOnboarding = false;
    if (user.role === "patient") {
      if (!user.patientProfile || (!user.patientProfile.dateOfBirth && !user.patientProfile.age)) {
        needsOnboarding = true;
      }
    }

    const token = await signToken({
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
        error:
          process.env.NODE_ENV === "development"
            ? `Database Error: ${msg}. Check DATABASE_URL in .env.local.`
            : "Server error. Please try again.",
      },
      { status: 500 }
    );
  }
}