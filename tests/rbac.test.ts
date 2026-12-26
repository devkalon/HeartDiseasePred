import {GET as care,PATCH as complete} from "../src/app/api/patient/recommendations/route";
import {PATCH as toggle} from "../src/app/api/admin/users/[id]/route";
import {PATCH as resetPassword} from "../src/app/api/auth/recovery/route";
import {GET as events} from "../src/app/api/realtime/events/route";
import {GET as messages,POST as send} from "../src/app/api/messages/route";
import {PATCH as markRead} from "../src/app/api/messages/read/route";
import {PATCH as review} from "../src/app/api/doctor/reports/[id]/review/route";
import {GET as logs} from "../src/app/api/admin/logs/route";
import {GET as schedule} from "../src/app/api/management/appointments/route";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";
import { NextRequest } from "next/server";
import prisma from "../src/lib/db";
import { signToken } from "../src/lib/auth";
import { proxy } from "../src/proxy";

import { GET as getPatientProfile } from "../src/app/api/patient/profile/route";
import { GET as getPatientHistory } from "../src/app/api/patient/history/route";
import { GET as getDoctorPatients } from "../src/app/api/doctor/patients/route";
import { GET as getDoctorReports } from "../src/app/api/doctor/reports/route";
import { GET as getDoctorProfile } from "../src/app/api/doctor/profile/route";
import { GET as getMgmtOverview } from "../src/app/api/management/overview/route";
import { GET as getMgmtDoctors } from "../src/app/api/management/doctors/route";
import { GET as getAdminUsers } from "../src/app/api/admin/users/route";
import { GET as getAdminServer } from "../src/app/api/admin/server/route";
import { GET as getAdminAnalytics } from "../src/app/api/admin/analytics/route";
import { GET as getAdminOrgs } from "../src/app/api/admin/administrations/route";
import {
  GET as getAdminPatientById,
  PATCH as patchAdminPatientById,
  DELETE as deleteAdminPatientById,
} from "../src/app/api/admin/patients/[id]/route";
import {
  POST as grantClinicalAccess,
  DELETE as revokeClinicalAccess,
} from "../src/app/api/admin/clinical-access/route";
import { POST as postPrediction, DELETE as deletePrediction } from "../src/app/api/predictions/route";
import { POST as postAssistant } from "../src/app/api/assistant/route";
import { GET as getAppointments, PATCH as patchAppointment } from "../src/app/api/appointments/route";

function makeReq(url: string, options?: { method?: string; token?: string; body?: unknown }) {
  const headers = new Headers();
  if (options?.token) headers.set("cookie", `token=${options.token}`);
  if (options?.body !== undefined) headers.set("content-type", "application/json");
  return new NextRequest(new URL(url, "http://localhost:3000"), {
    method: options?.method || "GET",
    headers,
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

async function makeExpiredToken(id: string, email: string, role: "patient" | "doctor" | "management" | "admin") {
  const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
  return new SignJWT({ id, email, role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(Math.floor(Date.now() / 1000) - 7200)
    .setIssuer("cardioai")
    .setAudience("cardioai-web")
    .setExpirationTime(Math.floor(Date.now() / 1000) - 3600)
    .sign(secret);
}

async function runTests() {
  if(!["127.0.0.1","localhost","[::1]"].includes(new URL(process.env.DATABASE_URL!).hostname))
    throw Error("RBAC fixtures require a local test database.");
  const runId = randomUUID().slice(0, 8);
  const createdUserIds: string[] = [];
  const createdOrgIds: string[] = [];

  let passed = 0;
  async function test(name: string, fn: () => Promise<void>) {
    try {
      await fn();
      passed += 1;
      console.log(`PASS: ${name}`);
    } catch (err) {
      console.error(`FAIL: ${name}`);
      throw err;
    }
  }

  try {
    // 1. Seed synthetic organizations and users
    const orgA = await prisma.administration.create({
      data: { name: `Test Org A ${runId}`, code: `ORG-A-${runId}`, type: "hospital" },
    });
    const orgB = await prisma.administration.create({
      data: { name: `Test Org B ${runId}`, code: `ORG-B-${runId}`, type: "hospital" },
    });
    createdOrgIds.push(orgA.id, orgB.id);

    const docAUser = await prisma.user.create({
      data: {
        name: "Doc A",
        email: `doca-${runId}@test.local`,
        password: "hash",
        role: "doctor",
        administrationId: orgA.id,
        doctorProfile: { create: { specialization: "Cardiology", department: "Cardiology", administrationId: orgA.id } },
      },
      include: { doctorProfile: true },
    });
    const patientAUser = await prisma.user.create({
      data: {
        name: "Patient A",
        email: `pata-${runId}@test.local`,
        password: "hash",
        role: "patient",
        administrationId: orgA.id,
        patientProfile: {
          create: {
            age: 45,
            gender: "male",
            administrationId: orgA.id,
            assignedDoctorId: docAUser.doctorProfile!.id,
            riskLevel: "medium",
          },
        },
      },
      include: { patientProfile: true },
    });
    const patientBUser = await prisma.user.create({
      data: {
        name: "Patient B",
        email: `patb-${runId}@test.local`,
        password: "hash",
        role: "patient",
        administrationId: orgA.id,
        patientProfile: {
          create: {
            age: 52,
            gender: "female",
            administrationId: orgA.id,
            assignedDoctorId: null, // unassigned to Doc A
            riskLevel: "high",
          },
        },
      },
      include: { patientProfile: true },
    });
    const patientOrgBUser = await prisma.user.create({
      data: {
        name: "Patient OrgB",
        email: `patorgb-${runId}@test.local`,
        password: "hash",
        role: "patient",
        administrationId: orgB.id,
        patientProfile: {
          create: {
            age: 60,
            gender: "male",
            administrationId: orgB.id,
            assignedDoctorId: docAUser.doctorProfile!.id, // even if assigned, different org!
            riskLevel: "high",
          },
        },
      },
      include: { patientProfile: true },
    });
    const mgmtAUser = await prisma.user.create({
      data: {
        name: "Mgmt A",
        email: `mgmta-${runId}@test.local`,
        password: "hash",
        role: "management",
        administrationId: orgA.id,
      },
    });
    const adminUser = await prisma.user.create({
      data: {
        name: "Admin Test",
        email: `admin-${runId}@test.local`,
        password: "hash",
        role: "admin",
      },
    });
    const inactivePatientUser = await prisma.user.create({
      data: {
        name: "Inactive Patient",
        email: `inactive-${runId}@test.local`,
        password: "hash",
        role: "patient",
        isActive: false,
        administrationId: orgA.id,
      },
    });

    createdUserIds.push(
      docAUser.id,
      patientAUser.id,
      patientBUser.id,
      patientOrgBUser.id,
      mgmtAUser.id,
      adminUser.id,
      inactivePatientUser.id
    );

    const aptB = await prisma.appointment.create({
      data: {
        patientId: patientBUser.patientProfile!.id,
        doctorId: docAUser.id,
        administrationId: orgA.id,
        date: new Date(),
        time: "10:00",
        status: "scheduled",
      },
    });

    const tokPatA = await signToken({ id: patientAUser.id, email: patientAUser.email, role: "patient" });
    const tokPatB = await signToken({ id: patientBUser.id, email: patientBUser.email, role: "patient" });
    const tokDocA = await signToken({ id: docAUser.id, email: docAUser.email, role: "doctor" });
    const tokMgmtA = await signToken({ id: mgmtAUser.id, email: mgmtAUser.email, role: "management" });
    const tokAdmin = await signToken({ id: adminUser.id, email: adminUser.email, role: "admin" });
    const tokInactive = await signToken({ id: inactivePatientUser.id, email: inactivePatientUser.email, role: "patient" });
    const tokExpired = await makeExpiredToken(patientAUser.id, patientAUser.email, "patient");

    // 2. PATIENT isolation tests
    await test("Patient A can read own profile and history", async () => {
      const r1 = await getPatientProfile(makeReq("http://localhost:3000/api/patient/profile", { token: tokPatA }));
      assert.equal(r1.status, 200);
      const r2 = await getPatientHistory(makeReq("http://localhost:3000/api/patient/history", { token: tokPatA }));
      assert.equal(r2.status, 200);
    });

    await test("Patient A cannot access Patient B's history, admin record, or appointment", async () => {
      const r1 = await getPatientHistory(
        makeReq(`http://localhost:3000/api/patient/history?userId=${patientBUser.id}`, { token: tokPatA })
      );
      assert.equal(r1.status, 403);

      const r2 = await getAdminPatientById(
        makeReq(`http://localhost:3000/api/admin/patients/${patientBUser.patientProfile!.id}`, { token: tokPatA }),
        { params: Promise.resolve({ id: patientBUser.patientProfile!.id }) }
      );
      assert.equal(r2.status, 403);

      const r3 = await patchAppointment(
        makeReq("http://localhost:3000/api/appointments", {
          method: "PATCH",
          token: tokPatA,
          body: { appointmentId: aptB.id, status: "cancelled" },
        })
      );
      assert.notEqual(r3.status, 200);
    });

    await test("Patient A cannot access doctor, management, or admin dashboards/APIs", async () => {
      for (const path of ["/doctor/dashboard", "/management/dashboard", "/admin/dashboard"]) {
        const res = await proxy(makeReq(`http://localhost:3000${path}`, { token: tokPatA }));
        assert.equal(res.status, 307);
        assert.ok(res.headers.get("location")?.includes("/403"));
      }
      assert.equal((await getDoctorPatients(makeReq("http://localhost:3000/api/doctor/patients", { token: tokPatA }))).status, 403);
      assert.equal((await getMgmtOverview(makeReq("http://localhost:3000/api/management/overview", { token: tokPatA }))).status, 403);
      assert.equal((await getAdminUsers(makeReq("http://localhost:3000/api/admin/users", { token: tokPatA }))).status, 403);
    });

    // 3. DOCTOR isolation tests
    await test("Doctor A can access assigned Patient A in Org A, but NOT unassigned Patient B or cross-org Patient OrgB", async () => {
      const listRes = await getDoctorPatients(makeReq("http://localhost:3000/api/doctor/patients", { token: tokDocA }));
      assert.equal(listRes.status, 200);
      const listJson = await listRes.json();
      const ids = (listJson.patients as {userId:string}[]).map((p) => p.userId);
      assert.ok(ids.includes(patientAUser.id));
      assert.ok(!ids.includes(patientBUser.id));
      assert.ok(!ids.includes(patientOrgBUser.id));

      const okHist = await getPatientHistory(
        makeReq(`http://localhost:3000/api/patient/history?userId=${patientAUser.id}`, { token: tokDocA })
      );
      assert.equal(okHist.status, 200);

      const unassignedHist = await getPatientHistory(
        makeReq(`http://localhost:3000/api/patient/history?userId=${patientBUser.id}`, { token: tokDocA })
      );
      assert.equal(unassignedHist.status, 403);

      const crossOrgHist = await getPatientHistory(
        makeReq(`http://localhost:3000/api/patient/history?userId=${patientOrgBUser.id}`, { token: tokDocA })
      );
      assert.equal(crossOrgHist.status, 403);
    });

    await test("Doctor A cannot access management or admin routes", async () => {
      assert.equal((await getMgmtOverview(makeReq("http://localhost:3000/api/management/overview", { token: tokDocA }))).status, 403);
      assert.equal((await getAdminUsers(makeReq("http://localhost:3000/api/admin/users", { token: tokDocA }))).status, 403);
      assert.equal((await getAdminOrgs(makeReq("http://localhost:3000/api/admin/administrations", { token: tokDocA }))).status, 403);
      const pRes = await proxy(makeReq("http://localhost:3000/admin/dashboard", { token: tokDocA }));
      assert.ok(pRes.headers.get("location")?.includes("/403"));
    });

    // 4. MANAGEMENT isolation tests
    await test("Management A can access Org A overview/doctors, but NOT admin tools or clinical/doctor endpoints", async () => {
      assert.equal((await getMgmtOverview(makeReq("http://localhost:3000/api/management/overview", { token: tokMgmtA }))).status, 200);
      assert.equal((await getMgmtDoctors(makeReq("http://localhost:3000/api/management/doctors", { token: tokMgmtA }))).status, 200);

      assert.equal((await getAdminUsers(makeReq("http://localhost:3000/api/admin/users", { token: tokMgmtA }))).status, 403);
      assert.equal((await getAdminServer(makeReq("http://localhost:3000/api/admin/server", { token: tokMgmtA }))).status, 403);
      assert.equal((await getAdminAnalytics(makeReq("http://localhost:3000/api/admin/analytics", { token: tokMgmtA }))).status, 403);
      assert.equal((await getDoctorReports(makeReq("http://localhost:3000/api/doctor/reports", { token: tokMgmtA }))).status, 403);
      assert.equal((await getDoctorProfile(makeReq("http://localhost:3000/api/doctor/profile", { token: tokMgmtA }))).status, 403);
      assert.equal((await getPatientHistory(makeReq("http://localhost:3000/api/patient/history", { token: tokMgmtA }))).status, 403);
      assert.equal((await getAppointments(makeReq("http://localhost:3000/api/appointments", { token: tokMgmtA }))).status, 403);
    });

    // 5. ADMIN & explicit clinical permission tests
    await test("Admin can access admin tools, but needs explicit permission for individual clinical records", async () => {
      assert.equal((await getAdminUsers(makeReq("http://localhost:3000/api/admin/users", { token: tokAdmin }))).status, 200);
      assert.equal((await getAdminServer(makeReq("http://localhost:3000/api/admin/server", { token: tokAdmin }))).status, 200);
      assert.equal((await getAdminAnalytics(makeReq("http://localhost:3000/api/admin/analytics", { token: tokAdmin }))).status, 200);

      // Without explicit permission -> 403
      const deniedGet = await getAdminPatientById(
        makeReq(`http://localhost:3000/api/admin/patients/${patientAUser.patientProfile!.id}`, { token: tokAdmin }),
        { params: Promise.resolve({ id: patientAUser.patientProfile!.id }) }
      );
      assert.equal(deniedGet.status, 403);

      const deniedPatch = await patchAdminPatientById(
        makeReq(`http://localhost:3000/api/admin/patients/${patientAUser.patientProfile!.id}`, {
          method: "PATCH",
          token: tokAdmin,
          body: { medicalHistory: "Unauthorized edit" },
        }),
        { params: Promise.resolve({ id: patientAUser.patientProfile!.id }) }
      );
      assert.equal(deniedPatch.status, 403);

      // Patient A grants explicit permission to Admin
      const grantRes = await grantClinicalAccess(
        makeReq("http://localhost:3000/api/admin/clinical-access", {
          method: "POST",
          token: tokPatA,
          body: { adminUserId: adminUser.id, reason: "Support audit", durationMinutes: 15 },
        })
      );
      assert.equal(grantRes.status, 201);

      const allowedGet = await getAdminPatientById(
        makeReq(`http://localhost:3000/api/admin/patients/${patientAUser.patientProfile!.id}`, { token: tokAdmin }),
        { params: Promise.resolve({ id: patientAUser.patientProfile!.id }) }
      );
      assert.equal(allowedGet.status, 200);

      // Revoke permission -> 403 again
      const revokeRes = await revokeClinicalAccess(
        makeReq(`http://localhost:3000/api/admin/clinical-access?adminUserId=${adminUser.id}`, {
          method: "DELETE",
          token: tokPatA,
        })
      );
      assert.equal(revokeRes.status, 200);

      const revokedGet = await getAdminPatientById(
        makeReq(`http://localhost:3000/api/admin/patients/${patientAUser.patientProfile!.id}`, { token: tokAdmin }),
        { params: Promise.resolve({ id: patientAUser.patientProfile!.id }) }
      );
      assert.equal(revokedGet.status, 403);
    });

    // 6. Expired session & Inactive account tests
    await test("Expired sessions and inactive accounts are rejected everywhere", async () => {
      assert.equal((await getPatientProfile(makeReq("http://localhost:3000/api/patient/profile", { token: tokExpired }))).status, 401);
      assert.equal((await getPatientProfile(makeReq("http://localhost:3000/api/patient/profile", { token: tokInactive }))).status, 401);
      assert.equal((await deletePrediction(makeReq("http://localhost:3000/api/predictions", { method: "DELETE", token: tokInactive }))).status, 401);

      const expPred = await postPrediction(
        makeReq("http://localhost:3000/api/predictions", {
          method: "POST",
          token: tokExpired,
          body: { age: 50, sex: 1, chest_pain_type: 2, resting_bp: 130, cholesterol: 220, fasting_blood_sugar: 0, resting_ecg: 0, max_heart_rate: 150, exercise_angina: 0, oldpeak: 1.0, st_slope: 2 },
        })
      );
      assert.equal(expPred.status, 401);

      const inactAssist = await postAssistant(
        makeReq("http://localhost:3000/api/assistant", {
          method: "POST",
          token: tokInactive,
          body: { query: "What is my blood pressure?" },
        })
      );
      assert.equal(inactAssist.status, 401);
    });

    // 7. Unauthorized DELETE tests
    await test("Non-admins cannot delete patient records", async () => {
      for (const tok of [tokPatA, tokPatB, tokDocA, tokMgmtA]) {
        const res = await deleteAdminPatientById(
          makeReq(`http://localhost:3000/api/admin/patients/${patientBUser.patientProfile!.id}`, {
            method: "DELETE",
            token: tok,
          }),
          { params: Promise.resolve({ id: patientBUser.patientProfile!.id }) }
        );
        assert.equal(res.status, 403);
      }
    });

    const req=(token:string,url="",body?:object)=>makeReq("http://localhost/api/"+url,{token,method:body?"POST":"GET",body});
    await test("New routes reject cross-role access",async()=>{
      assert.equal((await logs(req(tokMgmtA))).status,403);
      assert.equal((await logs(req(tokAdmin))).status,200);
      assert.equal((await schedule(req(tokDocA))).status,403);
      assert.equal((await schedule(req(tokMgmtA))).status,200);
      assert.equal((await review(req(tokPatA),{params:Promise.resolve({id:randomUUID()})})).status,403);
      for(const token of [tokMgmtA,tokAdmin])assert.equal((await messages(req(token))).status,403);
    });
    await test("Messages require an active assignment and recipient read",async()=>{
      const peerId=patientAUser.id;
      const doc=(await messages(req(tokPatA)).then(r=>r.json())).peers[0].id;
      assert.equal((await messages(req(tokDocA,"messages?peerId="+patientBUser.id))).status,403);
      assert.equal((await send(req(tokDocA,"messages",{peerId,content:"Test"}))).status,201);
      const thread=await (await messages(req(tokPatA,"messages?peerId="+doc))).json();
      const messageIds=[thread.messages[0].id];
      assert.equal((await (await markRead(req(tokDocA,"read",{peerId,messageIds}))).json()).count,0);
      assert.equal((await (await markRead(req(tokPatA,"read",{peerId:doc,messageIds}))).json()).count,1);
    });
    await test("Care progress remains private and staff deactivation revokes prior tokens",async()=>{
      const item="followup";
      assert.equal((await complete(req(tokPatA,"care",{item,completed:true}))).status,200);
      const done=async(token:string)=> (await (await care(req(token))).json()).items.find((i:{item:string})=>i.item===item).completed;
      assert.equal(await done(tokPatA),true);
      assert.equal(await done(tokPatB),false);
      assert.equal((await care(req(tokDocA))).status,403);
      const context={params:Promise.resolve({id:docAUser.id})};
      assert.equal((await toggle(req(tokMgmtA,"toggle",{isActive:false}),context)).status,403);
      for(const isActive of [false,true]){
        assert.equal((await toggle(req(tokAdmin,"toggle",{isActive}),context)).status,200);
        assert.equal((await messages(req(tokDocA))).status,401);
      }
    });
    await test("Password reset consumes the token and revokes active sessions",async()=>{
      const crypto=await import("node:crypto");
      const token=crypto.randomBytes(32).toString("hex");
      const digest=crypto.createHash("sha256").update(token).digest("hex");
      await prisma.$executeRaw`INSERT INTO cardio_private.reset_tokens VALUES(${digest},${patientBUser.id},0,now()+interval '1 minute')`;
      const reset=()=>resetPassword(req("","reset",{token,password:randomUUID()}));
      assert.equal((await reset()).status,200);
      assert.equal((await reset()).status,400);
      assert.equal((await getPatientHistory(req(tokPatB))).status,401);
    });
    await test("Streams and requests reject revoked sessions",async()=>{
      assert.equal((await events(req(tokInactive))).status,401);
      const stream=await events(req(tokPatA));
      assert.equal(stream.status,200);
      await stream.body?.cancel();
      await prisma.user.update({where:{id:patientAUser.id},data:{tokenVersion:{increment:1}}});
      assert.equal((await events(req(tokPatA))).status,401);
      assert.equal((await getPatientHistory(req(tokPatA))).status,401);
    });

    console.log(`\nAll ${passed} RBAC authorization tests passed!`);
  } finally {
    // Cleanup synthetic test data
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } }).catch(() => {});
    }
    if (createdOrgIds.length > 0) {
      await prisma.administration.deleteMany({ where: { id: { in: createdOrgIds } } }).catch(() => {});
    }
    await prisma.$disconnect();
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
