import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import { z } from "zod";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const googleAuthSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(120),
  avatar: z.string().optional().nullable(),
  googleId: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = googleAuthSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Google authentication payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { email, name, avatar } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { patientProfile: true },
    });

    let isNewUser = false;
    let needsOnboarding = false;

    if (!user) {
      // Create new user account with high-entropy randomized password hash
      const randomSecret = crypto.randomUUID() + crypto.randomBytes(16).toString("hex");
      const hashedPassword = await bcrypt.hash(randomSecret, 10);

      user = await prisma.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          role: "patient",
          avatar: avatar || null,
        },
        include: { patientProfile: true },
      });

      // Initialize default patient profile
      const patientProfile = await prisma.patientProfile.create({
        data: {
          userId: user.id,
          healthScore: 85,
          riskLevel: "low",
          status: "stable",
        },
      });

      user.patientProfile = patientProfile;
      isNewUser = true;
      needsOnboarding = true;
    } else {
      // Existing user: check if basic details (DOB or age) are present
      if (!user.patientProfile) {
        user.patientProfile = await prisma.patientProfile.create({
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

    // Sign session token
    const token = await signToken({
      id: user.id,
      email: user.email,
      role: user.role as "patient" | "doctor" | "management" | "admin",
    });

    const response = NextResponse.json({
      message: isNewUser ? "Account created via Google" : "Signed in with Google",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      isNewUser,
      needsOnboarding,
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[api/auth/google] Error:", msg);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? `Database Error: ${msg}. Check DATABASE_URL in .env.local or restore your Supabase project.`
            : "Failed to authenticate with Google",
      },
      { status: 500 }
    );
  }
}
