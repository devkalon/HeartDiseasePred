import type {Prisma} from "@prisma/client";
import { serial, failure } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(12).refine(value=>Buffer.byteLength(value)<=72,"Use at most 72 bytes"),
  role: z.enum(["patient", "doctor", "management", "admin"]),
  phone: z.string().optional(),
  administrationId: z.string().optional(),
  specialization: z.string().optional(),
  department: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "all";

    const where: Prisma.UserWhereInput = {};
    if (role !== "all") where.role = role;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        administration: { select: { id: true, name: true, code: true } },

        doctorProfile: { select: { id: true, specialization: true, department: true } },

      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      isActive: u.isActive,
      createdAt: u.createdAt,
      administration: u.administration,
      specialization: u.doctorProfile?.specialization || null,


    }));

    return NextResponse.json({ users: formatted, count: formatted.length });
  } catch (err) {
    console.error("[api/admin/users] GET Error:", err);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const body = await req.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }

    const { name, email, password, role, phone, administrationId, specialization, department } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "User already exists with this email" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await serial(async tx => {
      await writeAuditLog({ userId: auth.user.id, action: "CREATE_ACCOUNT", category: "admin" }, tx);
      return tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role,
          phone,
          administrationId: administrationId || null,
          ...(role === "doctor" ? {
            doctorProfile: {
              create: {
                specialization: specialization || "Cardiologist",
                department: department || "Cardiology",
                administrationId: administrationId || null,
              },
            },
          } : {}),
          ...(role === "patient" ? {
            patientProfile: {
              create: {
                administrationId: administrationId || null,
                riskLevel: "low",
                status: "stable",
              },
            },
          } : {}),
        },
        include: {
          administration: true,
          doctorProfile: true,
          patientProfile: true,
        },
      });
    });

    return NextResponse.json({ message: "User created successfully", user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } }, { status: 201 });
  } catch (err) { return failure(err) }
}
