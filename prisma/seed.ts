import "dotenv/config";
import prisma from "../src/lib/db";
import bcrypt from "bcryptjs";

async function main() {
  const host = new URL(process.env.DATABASE_URL || "").hostname;
  if (process.env.NODE_ENV === "production" || !["127.0.0.1","localhost","[::1]"].includes(host)) {
    throw new Error("Seed only a disposable local database.");
  }
  const password=process.env.LOCAL_SEED_PASSWORD;
  if (!password || password.length<12 || Buffer.byteLength(password)>72) throw new Error("Set LOCAL_SEED_PASSWORD (12 characters minimum, 72 bytes maximum).");
  const defaultPassword = await bcrypt.hash(password, 12);

  // 1. Seed Administrations
  const adminOrg1 = await prisma.administration.upsert({
    where: { code: "CCA-01" },
    update: {
      name: "Central Cardiology Administration",
      city: "New York",
      state: "NY",
      country: "USA",
      type: "hospital",
    },
    create: {
      name: "Central Cardiology Administration",
      code: "CCA-01",
      type: "hospital",
      address: "500 Heart Plaza, Suite 400",
      city: "New York",
      state: "NY",
      country: "USA",
      phone: "+1-800-555-CARDIO",
      email: "administration@cardioai.com",
    },
  });

  const adminOrg2 = await prisma.administration.upsert({
    where: { code: "MHI-02" },
    update: {
      name: "Metropolitan Heart Institute",
      city: "Boston",
      state: "MA",
      country: "USA",
      type: "clinic",
    },
    create: {
      name: "Metropolitan Heart Institute",
      code: "MHI-02",
      type: "clinic",
      address: "120 Beacon Parkway",
      city: "Boston",
      state: "MA",
      country: "USA",
      phone: "+1-617-555-HEART",
      email: "boston@cardioai.com",
    },
  });

  console.log(`  ✅ Administration seeded: ${adminOrg1.name} (${adminOrg1.code})`);
  console.log(`  ✅ Administration seeded: ${adminOrg2.name} (${adminOrg2.code})`);

  // 2. Seed Admin User
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@cardioai.com" },
    update: {
      name: "Alex Kumar",
      role: "admin",
      password: defaultPassword,
      administrationId: adminOrg1.id,
    },
    create: {
      email: "admin@cardioai.com",
      name: "Alex Kumar",
      role: "admin",
      password: defaultPassword,
      phone: "+1-555-0100",
      administrationId: adminOrg1.id,
    },
  });
  console.log(`  ✅ Admin: ${adminUser.email}`);

  // 3. Seed Management User
  const mgmtUser = await prisma.user.upsert({
    where: { email: "management@cardioai.com" },
    update: {
      name: "Emily Chen",
      role: "management",
      password: defaultPassword,
      administrationId: adminOrg1.id,
    },
    create: {
      email: "management@cardioai.com",
      name: "Emily Chen",
      role: "management",
      password: defaultPassword,
      phone: "+1-555-0101",
      administrationId: adminOrg1.id,
    },
  });
  console.log(`  ✅ Management: ${mgmtUser.email}`);

  // 4. Seed Doctors
  const doctor1User = await prisma.user.upsert({
    where: { email: "doctor@cardioai.com" },
    update: {
      name: "Dr. Sarah Wilson",
      role: "doctor",
      password: defaultPassword,
      administrationId: adminOrg1.id,
    },
    create: {
      email: "doctor@cardioai.com",
      name: "Dr. Sarah Wilson",
      role: "doctor",
      password: defaultPassword,
      phone: "+1-555-0102",
      administrationId: adminOrg1.id,
    },
  });

  const doctor1Profile = await prisma.doctorProfile.upsert({
    where: { userId: doctor1User.id },
    update: {
      specialization: "Interventional Cardiology",
      licenseNumber: "MED-NY-84920",
      department: "Cardiology",
      experience: 12,
      rating: 4.9,
      administrationId: adminOrg1.id,
    },
    create: {
      userId: doctor1User.id,
      specialization: "Interventional Cardiology",
      licenseNumber: "MED-NY-84920",
      department: "Cardiology",
      experience: 12,
      rating: 4.9,
      administrationId: adminOrg1.id,
    },
  });
  console.log(`  ✅ Doctor: ${doctor1User.email} (${doctor1Profile.specialization})`);

  const doctor2User = await prisma.user.upsert({
    where: { email: "rajesh.kumar@cardioai.com" },
    update: {
      name: "Dr. Rajesh Kumar",
      role: "doctor",
      password: defaultPassword,
      administrationId: adminOrg1.id,
    },
    create: {
      email: "rajesh.kumar@cardioai.com",
      name: "Dr. Rajesh Kumar",
      role: "doctor",
      password: defaultPassword,
      phone: "+1-555-0103",
      administrationId: adminOrg1.id,
    },
  });

  const doctor2Profile = await prisma.doctorProfile.upsert({
    where: { userId: doctor2User.id },
    update: {
      specialization: "Electrophysiology",
      licenseNumber: "MED-MA-61109",
      department: "Cardiology",
      experience: 15,
      rating: 4.8,
      administrationId: adminOrg1.id,
    },
    create: {
      userId: doctor2User.id,
      specialization: "Electrophysiology",
      licenseNumber: "MED-MA-61109",
      department: "Cardiology",
      experience: 15,
      rating: 4.8,
      administrationId: adminOrg1.id,
    },
  });
  console.log(`  ✅ Doctor: ${doctor2User.email} (${doctor2Profile.specialization})`);

  // 5. Seed Patients with clinical profiles
  const PATIENTS = [
    {
      name: "John Doe",
      email: "patient@cardioai.com",
      age: 55,
      gender: "male",
      bloodGroup: "A+",
      riskLevel: "high",
      status: "requires_attention",
      healthScore: 68,
      medicalHistory: "Hypertension, Type-2 Diabetes Mellitus",
      currentDiagnosis: "Essential Hypertension, Elevated Triglycerides",
      doctorProfileId: doctor1Profile.id,
      adminId: adminOrg1.id,
      phone: "+1-555-0201",
      city: "New York",
    },
    {
      name: "Emily Davis",
      email: "emily.davis@cardioai.com",
      age: 62,
      gender: "female",
      bloodGroup: "B+",
      riskLevel: "high",
      status: "requires_attention",
      healthScore: 64,
      medicalHistory: "Hyperlipidemia, Familial CAD",
      currentDiagnosis: "Coronary Atherosclerosis",
      doctorProfileId: doctor1Profile.id,
      adminId: adminOrg1.id,
      phone: "+1-555-0202",
      city: "New York",
    },
    {
      name: "Robert Chen",
      email: "robert.chen@cardioai.com",
      age: 48,
      gender: "male",
      bloodGroup: "O+",
      riskLevel: "medium",
      status: "stable",
      healthScore: 78,
      medicalHistory: "Mild Hypertension",
      currentDiagnosis: "Pre-hypertension, Stress-induced Tachycardia",
      doctorProfileId: doctor2Profile.id,
      adminId: adminOrg1.id,
      phone: "+1-555-0203",
      city: "Boston",
    },
    {
      name: "Priya Kumar",
      email: "priya.kumar@cardioai.com",
      age: 45,
      gender: "female",
      bloodGroup: "AB+",
      riskLevel: "low",
      status: "good",
      healthScore: 92,
      medicalHistory: "No significant cardiac history",
      currentDiagnosis: "Normal Cardiovascular Profile",
      doctorProfileId: doctor2Profile.id,
      adminId: adminOrg2.id,
      phone: "+1-555-0204",
      city: "Boston",
    },
    {
      name: "James Wilson",
      email: "james.wilson@cardioai.com",
      age: 70,
      gender: "male",
      bloodGroup: "O-",
      riskLevel: "critical",
      status: "critical",
      healthScore: 42,
      medicalHistory: "Atrial Fibrillation, Prior Myocardial Infarction",
      currentDiagnosis: "Congestive Heart Failure, Chronic AFib",
      doctorProfileId: doctor1Profile.id,
      adminId: adminOrg1.id,
      phone: "+1-555-0205",
      city: "New York",
    },
  ];

  for (const p of PATIENTS) {
    const user = await prisma.user.upsert({
      where: { email: p.email },
      update: {
        name: p.name,
        role: "patient",
        password: defaultPassword,
        phone: p.phone,
        administrationId: p.adminId,
      },
      create: {
        email: p.email,
        name: p.name,
        role: "patient",
        password: defaultPassword,
        phone: p.phone,
        administrationId: p.adminId,
      },
    });

    const profile = await prisma.patientProfile.upsert({
      where: { userId: user.id },
      update: {
        age: p.age,
        gender: p.gender,
        bloodGroup: p.bloodGroup,
        riskLevel: p.riskLevel,
        status: p.status,
        healthScore: p.healthScore,
        medicalHistory: p.medicalHistory,
        currentDiagnosis: p.currentDiagnosis,
        assignedDoctorId: p.doctorProfileId,
        administrationId: p.adminId,
        city: p.city,
      },
      create: {
        userId: user.id,
        age: p.age,
        gender: p.gender,
        bloodGroup: p.bloodGroup,
        riskLevel: p.riskLevel,
        status: p.status,
        healthScore: p.healthScore,
        medicalHistory: p.medicalHistory,
        currentDiagnosis: p.currentDiagnosis,
        assignedDoctorId: p.doctorProfileId,
        administrationId: p.adminId,
        city: p.city,
      },
    });

    // Create a realistic prediction record for the patient
    const hasPrediction = await prisma.predictionRecord.findFirst({
      where: { userId: user.id },
    });

    if (!hasPrediction) {
      await prisma.predictionRecord.create({
        data: {
          userId: user.id,
          patientProfileId: profile.id,
          age: p.age,
          sex: p.gender === "male" ? 1 : 0,
          cp: p.riskLevel === "critical" ? 4 : p.riskLevel === "high" ? 3 : 1,
          trestbps: p.riskLevel === "critical" ? 155 : p.riskLevel === "high" ? 140 : 120,
          chol: p.riskLevel === "critical" ? 285 : p.riskLevel === "high" ? 255 : 195,
          fbs: p.riskLevel === "high" || p.riskLevel === "critical" ? 1 : 0,
          restecg: p.riskLevel === "critical" ? 2 : 0,
          thalach: p.riskLevel === "critical" ? 115 : p.riskLevel === "high" ? 130 : 160,
          exang: p.riskLevel === "high" || p.riskLevel === "critical" ? 1 : 0,
          oldpeak: p.riskLevel === "critical" ? 2.8 : p.riskLevel === "high" ? 1.9 : 0.4,
          slope: p.riskLevel === "high" ? 2 : 1,
          prediction: p.riskLevel === "low" ? 0 : 1,
          confidence: p.healthScore < 50 ? 0.94 : p.healthScore < 70 ? 0.82 : 0.22,
          riskLevel: p.riskLevel,
          modelUsed: "stacking_ensemble",
          clinicalNotes: `Automated assessment for ${p.name}. Baseline status: ${p.status}.`,
        },
      });
    }

    console.log(`  ✅ Patient: ${user.name} (${user.email}) - Risk: ${p.riskLevel} - Admin Org: ${p.adminId ? "Assigned" : "None"}`);
  }

  console.log("\n✨ Supabase database seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });