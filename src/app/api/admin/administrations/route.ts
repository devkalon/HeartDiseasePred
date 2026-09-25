import { NextResponse, NextRequest } from "next/server";
import prisma from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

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
    const token = req.cookies.get("token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Superadmin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { name, code, type, address, city, state, country, phone, email } = body;

    if (!name || !code) {
      return NextResponse.json({ error: "Name and Code are required" }, { status: 400 });
    }

    const administration = await prisma.administration.create({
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

    return NextResponse.json({ message: "Administration created", administration }, { status: 201 });
  } catch (err) {
    console.error("[api/admin/administrations] POST Error:", err);
    return NextResponse.json({ error: "Failed to create administration" }, { status: 500 });
  }
}
