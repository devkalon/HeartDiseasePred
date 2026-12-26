import { NextRequest } from "next/server";
import { scoped, serial } from "@/lib/atomic";
import prisma from "@/lib/db";

import { z } from "zod";
const labels = {
  clinical: "Discuss your latest risk assessment with your clinician",
  ecg: "Ask your clinician to review your ECG",
  followup: "Check your next follow-up appointment",
  questions: "Prepare questions and your medication list for your next visit"
};
export function GET(req: NextRequest) {
  return scoped(req, ["patient"], async ({ id: userId }) => {
    const query = { where: { userId }, orderBy: { createdAt: "desc" as const } };
    const [clinical, ecg, progress] = await Promise.all([
      prisma.predictionRecord.findFirst({ ...query, select: { id: true, riskLevel: true } }),
      prisma.eCGRecord.findFirst({ ...query, select: { id: true, isAbnormal: true } }),
      prisma.$queryRaw<{ item: string, completed: boolean }[]>`SELECT item,completed FROM cardio_private.care_progress WHERE user_id=${userId}`
    ]);
    const items = Object.entries(labels).filter(([key]) => key === "clinical" ? clinical : key === "ecg" ? ecg : true).map(([key, label]) => {
      const item = key === "clinical" ? key + "-" + clinical?.id : key === "ecg" ? key + "-" + ecg?.id : key;
      const priority = key === "clinical" ? ["high", "critical"].includes(clinical!.riskLevel) : key === "ecg" && !!ecg?.isAbnormal;
      return { item, label, priority, completed: progress.find(p => p.item === item)?.completed ?? false };
    }).sort((a, b) => Number(b.priority) - Number(a.priority));
    return { items };
  });
}
export function PATCH(req: NextRequest) {
  return scoped(req, ["patient"], async ({ id: userId }) => {
    const { item, completed } = z.strictObject({ item: z.string().regex(/^(followup|questions|(clinical|ecg)-[a-f0-9-]{36})$/), completed: z.boolean() }).parse(await req.json());
    return serial(async tx => {
      const id = item.slice(item.indexOf("-") + 1);
      if (item.startsWith("clinical-")) await tx.predictionRecord.findFirstOrThrow({ where: { id, userId } });
      if (item.startsWith("ecg-")) await tx.eCGRecord.findFirstOrThrow({ where: { id, userId } });
      await tx.$executeRaw`INSERT INTO cardio_private.care_progress(user_id,item,completed) VALUES (${userId},${item},${completed})
        ON CONFLICT(user_id,item) DO UPDATE SET completed=excluded.completed,updated_at=now()`;
      return { item, completed };
    });
  });
}
