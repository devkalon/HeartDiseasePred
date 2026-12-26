import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import prisma from "../src/lib/db";

export async function fixture() {
  if (new URL(process.env.DATABASE_URL!).hostname !== "127.0.0.1") throw Error("Use isolated loopback PostgreSQL");
  const code = randomUUID();
  const password = randomUUID();
  const hash = await bcrypt.hash(password, 8);
  const { id: administrationId } = await prisma.administration.create({ data: { name: "Test", code } });
  const account = (role: string) => ({ name: "Test " + role, role, administrationId, email: code + role + "@example.test", password: hash });
  const doctor = await prisma.user.create({ data: { ...account("doctor"), doctorProfile: { create: { administrationId } } }, include: { doctorProfile: true } });
  const patient = await prisma.user.create({ data: { ...account("patient"), patientProfile: { create: { administrationId, age: 48, assignedDoctorId: doctor.doctorProfile!.id } } }, include: { patientProfile: true } });
  async function cleanup() {
    await prisma.user.delete({ where: { id: patient.id } });
    await prisma.user.delete({ where: { id: doctor.id } });
    await prisma.administration.delete({ where: { id: administrationId } });
    await prisma.$disconnect();
  }
  return { doctor, patient, password, cleanup };
}
