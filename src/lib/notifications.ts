import {setTimeout as wait} from "node:timers/promises";
import prisma from "./db";
import { canDoctorAccessPatient } from "./rbac";

export async function sendEmail(to: string, text: string, key: string) {
  const { RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM) {
    console.info("[notifications] Email disabled");
    return false;
  }
  for(let attempt=0;attempt<3;attempt++){
    if(attempt)await wait(250*2**attempt);
    try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(5000),
      headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify({ from: EMAIL_FROM, to: [to], subject: "CardioAI account update", text })
    });
    if (r.ok) return true;
    if(r.status!==429 && r.status<500)break;
    } catch { /* retry with the same idempotency key */ }
  }
  console.warn("[notifications] Email delivery failed");
  return false;
}

// Reads through a separate connection only after the caller's transaction resolves.
export async function notify(id: bigint) {
  try {
    const [e] = await prisma.$queryRaw<{ kind: string, patient_id: string, doctor_id: string, org_id: string }[]>`
      SELECT kind,patient_id,doctor_id,org_id FROM cardio_private.events WHERE id=${id} AND delivered_at IS NULL`;
    if (!e || !["appointment", "risk", "abnormal"].includes(e.kind)) return;
    const appointment = e.kind === "appointment";
    const to = await prisma.user.findFirst({
      where: {
        id: appointment ? e.patient_id : e.doctor_id || "", isActive: true,
        administrationId: e.org_id, role: appointment ? "patient" : "doctor"
      }
    });
    if (!to || (!appointment && !(await canDoctorAccessPatient({ ...to, role: "doctor" }, e.patient_id)).allowed)) return;
    if (await sendEmail(to.email, appointment ? "Your appointment schedule changed. Sign in to review it." : "A new assessment needs your attention. Sign in to review it.", "event-" + id))
      await prisma.$executeRaw`UPDATE cardio_private.events SET delivered_at=now() WHERE id=${id}`;
  } catch { console.warn("[notifications] Pending delivery"); }
}
