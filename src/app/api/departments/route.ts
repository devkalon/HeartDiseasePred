import { serial } from "@/lib/atomic";
import { writeAuditLog } from "@/lib/audit";
import { forbidden } from "@/lib/audit";
import type { NextRequest } from "next/server";
import prisma from "@/lib/db";
import { recordOwner } from "@/lib/record-owner";
import { z } from "zod";

const count = z.number().int().min(0).max(1000000);
const department = z.object({
  id: z.string().regex(/^dept-[0-9a-f-]{1,50}$/),
  name: z.string().trim().min(1).max(150),
  head: z.string().trim().min(1).max(150),
  doctors: count, beds: count, occupied: count,
}).refine(d => d.occupied <= d.beds);

async function handle(req: NextRequest) {
  const owner = await recordOwner(req);
  if (!owner) return Response.json({}, { status: 401 });
  const org = owner.administrationId;
  if (owner.role !== "management" || !org) return forbidden(owner?.id);
  if (req.method === "POST") {
    const parsed = z.array(department).min(1).max(100).safeParse(await req.json().catch(() => null));
    if (!parsed.success) return Response.json({}, { status: 400 });
    await serial(async tx=>{for(const d of parsed.data)await tx.$executeRaw`
      INSERT INTO cardio_private.departments (administration_id, id, details)
      VALUES (${org}, ${d.id}, ${JSON.stringify(d)}::jsonb)
      ON CONFLICT (administration_id,id) DO NOTHING`;
      await writeAuditLog({userId:owner.id,action:'SAVE_DEPARTMENTS',category:'system'},tx);
    });
  }
  const rows = await prisma.$queryRaw<{ details: unknown }[]>`
    SELECT details FROM cardio_private.departments WHERE administration_id = ${org} ORDER BY created_at DESC`;
  return Response.json({ departments: rows.map(row => row.details) }, { headers: { "Cache-Control": "private, no-store" } });
}

export { handle as GET, handle as POST };
