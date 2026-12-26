import { NextRequest } from "next/server";
import prisma from "@/lib/db";
import { requireAuth } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth.error) return auth.error;
  const { role, id, administrationId: org } = auth.user;
  const resume = req.headers.get("last-event-id") || "";
  const [head] = await prisma.$queryRaw<{ id: bigint }[]>`SELECT coalesce(max(id),0) id FROM cardio_private.events`;
  let cursor = /^\d{1,18}$/.test(resume) && BigInt(resume) <= head.id ? BigInt(resume) : head.id;
  let stopped = false, timer: ReturnType<typeof setTimeout>;
  function stop() { stopped = true; clearTimeout(timer); }
  const stream = new ReadableStream({
    cancel: stop,
    start(controller) {
      const encoder = new TextEncoder();
      const write = (data: string) => { if (!stopped) controller.enqueue(encoder.encode(data + "\n\n")) };
      function close() { if (!stopped) { stop(); controller.close() } }
      req.signal.addEventListener("abort", close, { once: true });
      write("retry: 3000\nid: " + cursor + "\ndata: ready");
      let last = 0;
      async function tick() {
        if (stopped) return;
        try {
          const { user } = await requireAuth(req);
          if (!user || user.id !== id || user.role !== role || user.administrationId !== org) return close();
          if (role !== "admin") {
            const rows = await prisma.$queryRaw<{ id: bigint, kind: string }[]>`
              SELECT e.id, e.kind FROM cardio_private.events e
              JOIN "PatientProfile" p ON p."userId"=e.patient_id
              JOIN "User" u ON u.id=p."userId" AND u."isActive" AND u.role='patient'
              LEFT JOIN "DoctorProfile" d ON d.id=p."assignedDoctorId"
              LEFT JOIN "User" doc ON doc.id=d."userId"
              LEFT JOIN "Administration" a ON a.id=p."administrationId"
              WHERE e.id>${cursor} AND (e.recipient_id IS NULL OR e.recipient_id=${id})
              AND ((${role}='patient' AND e.patient_id=${id} AND e.kind NOT IN ('message','read'))
                OR (a.status='active' AND a.id=${org} AND u."administrationId"=a.id AND e.org_id=a.id AND
                  ((${role}='management' AND e.kind IN ('appointment','risk','abnormal','report','review'))
                   OR (doc."isActive" AND doc.role='doctor' AND doc.id=e.doctor_id AND
                     d."administrationId"=a.id AND doc."administrationId"=a.id AND
                     ((${role}='doctor' AND doc.id=${id} AND e.kind IN ('risk','abnormal','appointment','message','read'))
                      OR (${role}='patient' AND e.patient_id=${id} AND e.kind IN ('message','read')))))))
              ORDER BY e.id LIMIT 100`;
            if (rows.length) {
              cursor = rows[rows.length - 1].id;
              const kind = role === "management" ? "capacity" : role === "doctor" && rows.some(r => ["risk", "abnormal"].includes(r.kind)) ? "alert" :
                role === "patient" ? "update" : rows[rows.length - 1].kind;
              if (role === "management" && org) {
                const scheduled = await prisma.appointment.count({ where: { administrationId: org, status: "scheduled" } });
                write("id: " + cursor + "\ndata: " + JSON.stringify({ kind, scheduled }));
              } else write("id: " + cursor + "\ndata: " + kind);
            }
          }
          if (Date.now() - last > 10000) {
            write(role === "admin" ? "data: database-online" : ": heartbeat");
            last = Date.now();
          }
          if (!stopped) timer = setTimeout(tick, role === "admin" ? 11000 : 2000);
        } catch { close() }
      }
      void tick();
    }
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "private, no-store, no-transform", "X-Accel-Buffering": "no" } });
}
