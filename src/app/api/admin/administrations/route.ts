import { z } from "zod";
import { serial, failure } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const administrations = await prisma.administration.findMany({
      include: {
        _count: {
          select: {
            patients: true,
            doctors: true,
            users: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    // Also fetch doctors for quick assignment in forms
    const doctors = await prisma.doctorProfile.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    const formattedDoctors = doctors.map((d) => ({
      id: d.id,
      name: d.user.name,
      email: d.user.email,
      specialization: d.specialization,
      department: d.department,
      administrationId: d.administrationId,
    }));

    return NextResponse.json({ administrations, doctors: formattedDoctors });
  } catch (err) {
    console.error("[api/admin/administrations] Error:", err);
    return NextResponse.json({ error: "Failed to fetch administrations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req, ["admin"]);
    if (auth.error) return auth.error;

    const label=z.string().trim().max(200);
    const body=z.object({name:label.min(1),code:label.min(1),type:label.optional(),address:label.optional(),
      city:label.optional(),state:label.optional(),country:label.optional(),phone:label.optional(),email:z.union([z.email(),z.literal("")]).optional()}).parse(await req.json());
    const { name, code, type, address, city, state, country, phone, email } = body;

    if (!name || !code) {
      return NextResponse.json({ error: "Name and Code are required" }, { status: 400 });
    }

    const administration=await serial(async tx=>{
      await writeAuditLog({userId:auth.user.id,category:"admin",action:"CREATE_ADMINISTRATION"},tx);
      return tx.administration.create({
      data: {
        name,
        code,
        type: type || "hospital",
        address,
        city,
        state,
        country: country || "India",
        phone,
        email,
      },
    });

    });
    return NextResponse.json({ message: "Administration created", administration }, { status: 201 });
  }catch(e){return failure(e)}
}
