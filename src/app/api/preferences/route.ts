import { forbidden } from "@/lib/audit";
import type { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { recordOwner } from "@/lib/record-owner";

const preferences = z.record(z.string().regex(/^[a-zA-Z][a-zA-Z0-9]{0,60}$/), z.boolean());

async function handle(req: NextRequest) {
  const owner = await recordOwner(req);
  if (!owner) return Response.json({}, { status: 401 });
  const role = req.nextUrl.searchParams.get("role");
  if (role !== owner.role) return forbidden(owner?.id);
  if (req.method === "PUT") {
    const parsed = preferences.safeParse(await req.json().catch(() => null));
    if (!parsed.success || Object.keys(parsed.data).length > 40) return Response.json({}, { status: 400 });
    await prisma.$executeRaw`INSERT INTO cardio_private.preferences (user_id, role, settings)
      VALUES (${owner.id}, ${role}, ${JSON.stringify(parsed.data)}::jsonb)
      ON CONFLICT (user_id, role) DO UPDATE SET settings = EXCLUDED.settings, updated_at = now()`;
    return Response.json({ saved: true });
  }
  const rows = await prisma.$queryRaw<{ settings: Record<string, boolean> }[]>`
    SELECT settings FROM cardio_private.preferences WHERE user_id = ${owner.id} AND role = ${role}`;
  return Response.json({ settings: rows[0]?.settings ?? null }, { headers: { "Cache-Control": "private, no-store" } });
}

export { handle as GET, handle as PUT };
