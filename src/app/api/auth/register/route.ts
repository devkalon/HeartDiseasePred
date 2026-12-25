import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

// role is NOT accepted from the client — always "patient" (S1)
const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Hardcode role to "patient" — never trust the client for privilege level (S1)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "patient",
        patientProfile: {
          create: {
            healthScore: 85,
            riskLevel: "low",
            status: "stable",
          },
        },
      },
      include: { patientProfile: true },
    });

    const token = await signToken({
      id: user.id,
      email: user.email,
      role: "patient",
    });

    const response = NextResponse.json({
      message: "User registered successfully",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      needsOnboarding: true,
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",          // S7
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[register] Error:", msg);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? `Database Error: ${msg}. Check DATABASE_URL in .env.local or restore your Supabase project.`
            : "Server error. Please try again.",
      },
      { status: 500 }
    );
  }
}
