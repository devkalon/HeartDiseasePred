import { Problem, type Tx } from "./atomic";
import { canDoctorAccessPatient, hasAdminClinicalPermission, type AuthenticatedUser } from "./rbac";

export async function chart(tx: Tx, actor: AuthenticatedUser, patientId: string) {
  const current = await tx.user.findFirst({ where: { id: actor.id, role: actor.role, isActive: true, tokenVersion: actor.tokenVersion, administrationId: actor.administrationId } });
  if (!current || !(actor.role === "patient" && actor.id === patientId ||
    actor.role === "doctor" && (await canDoctorAccessPatient(actor, patientId, tx)).allowed ||
    actor.role === "admin" && await hasAdminClinicalPermission(actor.id, patientId, tx))) throw new Problem(403);
  return tx.patientProfile.findFirstOrThrow({ where: { userId: patientId, user: { isActive: true, role: "patient" } } });
}

// Serialize sequence allocation through commit so a slower transaction cannot fall behind an SSE cursor.
export async function publish(tx: Tx, patientId: string, kind: "report" | "risk" | "abnormal" | "review" | "appointment" | "message" | "read", recipient: string | null = null) {
  const profile = await tx.patientProfile.findUniqueOrThrow({ where: { userId: patientId }, include: { assignedDoctor: true } });
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(784312)`;
  const [event] = await tx.$queryRaw<{ id: bigint }[]>`
    INSERT INTO cardio_private.events(kind,patient_id,doctor_id,org_id,recipient_id)
    VALUES(${kind},${patientId},${profile.assignedDoctor?.userId ?? null},${profile.administrationId},${recipient}) RETURNING id`;
  return event.id;
}
