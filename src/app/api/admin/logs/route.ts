import { NextRequest } from "next/server";
import { scoped } from "@/lib/atomic";
import prisma from "@/lib/db";

import { z } from "zod";
export function GET(req: NextRequest) {
  return scoped(req, ["admin"], async () => {
    const { page, filter } = z.object({ page: z.coerce.number().int().min(1).max(100000).default(1), filter: z.string().max(100).default("") }).parse(Object.fromEntries(req.nextUrl.searchParams));
    const where = { action: { contains: filter, mode: "insensitive" as const } };
    const logs = await prisma.auditLog.findMany({
      where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * 25, take: 26,
      select: { id: true, userId: true, action: true, entity: true, createdAt: true }
    });
    return { logs: logs.slice(0, 25), more: logs.length > 25 };
  });
}
