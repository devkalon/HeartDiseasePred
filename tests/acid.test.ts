import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { fixture } from "./fixture";
import prisma from "../src/lib/db";
import { serial } from "../src/lib/atomic";
import { writeAuditLog } from "../src/lib/audit";
import { publish } from "../src/lib/events";
import { signToken } from "../src/lib/auth";
import { GET, POST, PATCH } from "../src/app/api/appointments/route";

async function run() {
  delete process.env.RESEND_API_KEY;
  const { doctor, patient, cleanup } = await fixture();
  const userId = patient.id;
  try {
    let notified = false;
    await assert.rejects(serial(async tx => {
      await tx.predictionRecord.create({ data: { userId, patientProfileId: patient.patientProfile!.id, age: 48, sex: 1, cp: 2, trestbps: 130, chol: 210, fbs: 0, restecg: 0, thalach: 140, exang: 0, oldpeak: 1, slope: 1, ca: 1, thal: 2, prediction: 1, confidence: 0.85 } });
      await tx.patientProfile.update({ where: { userId }, data: { healthScore: 10 } });
      await writeAuditLog({ userId, category: "prediction", action: "ROLLBACK" }, tx);
      await publish(tx, userId, "risk");
      throw Error("forced failure");
    }).then(() => { notified = true }), /forced failure/);
    assert.equal(notified, false);
    assert.equal(await prisma.predictionRecord.count({ where: { userId } }), 0);
    assert.equal(await prisma.auditLog.count({ where: { userId } }), 0);
    assert.equal((await prisma.patientProfile.findUniqueOrThrow({ where: { userId } })).healthScore, 85);
    assert.deepEqual(await prisma.$queryRaw`SELECT id FROM cardio_private.events WHERE patient_id=${userId}`, []);
    console.log("PASS rollback, audit and event visibility");
    const token = await signToken({ ...patient, role: "patient" });
    const doc = await signToken({ ...doctor, role: "doctor" });
    const request = (body: object, auth = token) => new NextRequest("http://localhost/api/appointments", { method: "POST", headers: { cookie: "token=" + auth }, body: JSON.stringify(body) });
    const results = await Promise.all(["10:00", "10:00 AM"].map(time => POST(request({ doctorId: doctor.id, date: "2031-05-01", time }))));
    assert.deepEqual(results.map(r => r.status).sort(), [201, 409]);
    const { appointment } = await results.find(r => r.ok)!.json();
    const day = "2031-05-01";
    const list = async () => {
      const response = await GET(new NextRequest("http://localhost/api/appointments?date=" + day + "&doctorId=" + doctor.id, {
        headers: { cookie: "token=" + token }
      }));
      assert.equal(response.status, 200);
      return (await response.json()).slots as string[];
    };
    assert.equal((await list()).includes("10:00 AM"), false);
    assert.equal((await POST(request({ doctorId: doctor.id, date: "2000-01-01", time: "09:00" }))).status, 400);
    const change = { appointmentId: appointment.id, date: day, time: "11:00", revision: appointment.revision };
    assert.equal((await PATCH(request(change))).status, 200);
    assert.equal((await PATCH(request({ ...change, time: "09:00" }))).status, 409);
    const slots = await list();
    assert.ok(slots.includes("10:00 AM") && !slots.includes("11:00 AM"));
    console.log("PASS occupied slots, past dates, rescheduling and stale revision");
    const transitions = await Promise.all([PATCH(request({ appointmentId: appointment.id, status: "completed" }, doc)), PATCH(request({ appointmentId: appointment.id, status: "cancelled" }))]);
    assert.deepEqual(transitions.map(r => r.status).sort(), [200, 409]);
    assert.equal(await prisma.appointment.count({ where: { doctorId: doctor.id } }), 1);
    console.log("PASS concurrent slots and status transitions");
  } finally { await cleanup() }
}
run().catch(e => { console.error(e); process.exitCode = 1 });
