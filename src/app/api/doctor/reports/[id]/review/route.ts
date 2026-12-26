import { NextRequest } from "next/server";
import { z } from "zod";
import { scoped, serial, Problem } from "@/lib/atomic";
import { chart, publish } from "@/lib/events";
import { writeAuditLog } from "@/lib/audit";

export function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return scoped(req, ["doctor"], async doctor => {
    const id = z.string().uuid().parse((await params).id);
    const { type, clinicalNotes, status } = z.strictObject({
      status: z.enum(["stable", "requires_attention", "critical", "good", "discharged"]).optional(),
      type: z.enum(["clinical", "ecg"]), clinicalNotes: z.string().trim().min(1).max(4000)
    }).parse(await req.json());
    return serial(async tx => {
      const record = type === "ecg" ? await tx.eCGRecord.findUnique({ where: { id } }) : await tx.predictionRecord.findUnique({ where: { id } });
      if (!record) throw new Problem(404, "Report unavailable");
      const profile = await chart(tx, doctor, record.userId);
      if (record.patientProfileId !== profile.id) throw new Problem(403);
      const data = { clinicalNotes, reviewedBy: doctor.id, reviewedAt: new Date() };
      const where = { id, reviewedAt: null };
      if (type === "ecg") await tx.eCGRecord.update({ where, data });
      else await tx.predictionRecord.update({ where, data });
      if (status) await tx.patientProfile.update({ where: { id: profile.id }, data: { status } });
      await writeAuditLog({ entityId: id, action: "REVIEW_" + type.toUpperCase(), category: "prediction", userId: doctor.id }, tx);
      await publish(tx, record.userId, "review");
      return data;
    });
  });
}
