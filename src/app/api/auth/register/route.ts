import { serial } from "@/lib/atomic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import { registration } from "@/lib/auth-flow";
import { limitIdentity, getClientIp } from "@/lib/rate-limit";
import { writeAuditLog } from "@/lib/audit";

export const dynamic = "force-dynamic";

function duplicate() {
  return NextResponse.json({ error: "Unable to create this account. Try signing in or contact support." }, { status: 409 });
}

export async function POST(req: Request | NextRequest) {
  try {
    const ip = getClientIp(req);

    const body = await req.json().catch(() => null);
    const parsed = registration.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;
    const limit = await limitIdentity(req, "register", email, 10);
    if (limit) return limit;

    const existingUser = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } }, select: { id: true } });
    if (existingUser) {
      return duplicate();
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Hardcode role to "patient" — never trust the client for privilege level (S1)
    const { user, token } = await serial(async tx => {
      const user = await tx.user.create({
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
        tokenVersion: user.tokenVersion,
        id: user.id,
        email: user.email,
        role: "patient",
      });

      await writeAuditLog({
        userId: user.id,
        action: "USER_REGISTERED",
        category: "auth",
        details: "Patient account created",
        ipAddress: ip,
      }, tx);
      return { user, token };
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
    if (err && typeof err === "object" && "code" in err && err.code === "P2002") return duplicate();
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[register] Error:", msg);
    return NextResponse.json(
      {
        error: "Unable to complete registration right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
