import { forbidden } from "@/lib/audit";
import { serial, failure } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

const createDoctorSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(12).refine(value=>Buffer.byteLength(value)<=72,"Use at most 72 bytes"),
  phone: z.string().optional().nullable(),
  specialization: z.string().optional(),
  department: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req, ["management"]);
  if (auth.error) return auth.error;

  const orgId = auth.user.administrationId;
  if (!orgId) {
    return forbidden(auth.user?.id, "Management account is not assigned to an organization.");
  }

  try {
    const doctors = await prisma.user.findMany({
      where: {
        role: "doctor",
        administrationId: orgId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        doctorProfile: {
          select: {
            id: true,
            specialization: true,
            department: true,
            _count: {
              select: { assignedPatients: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users: doctors });
  } catch (err) {
    console.error("[api/management/doctors] GET Error:", err);
    return NextResponse.json({ error: "Could not load doctors." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req, ["management"]);
  if (auth.error) return auth.error;

  const orgId = auth.user.administrationId;
  if (!orgId) {
    return forbidden(auth.user?.id, "Management account is not assigned to an organization.");
  }

  try {
    const body = await req.json();
    const parsed = createDoctorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the doctor details and try again." },
        { status: 400 }
      );
    }

    const { name, email, password, phone, specialization, department } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const created = await serial(async tx => {
      await writeAuditLog({ userId: auth.user.id, action: "CREATE_ACCOUNT", category: "admin" }, tx);
      return tx.user.create({
        data: {
          name,
          email: normalizedEmail,
          password: passwordHash,
          phone: phone || null,
          role: "doctor",
          administrationId: orgId,
          doctorProfile: {
            create: {
              specialization: specialization || "Cardiology",
              department: department || "Cardiology",
              administrationId: orgId,
            },
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          administrationId: true,
          doctorProfile: {
            select: {
              id: true,
              specialization: true,
              department: true,
            },
          },
        },
      });
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) { return failure(err) }
}
