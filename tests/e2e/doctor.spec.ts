import { test, expect } from "@playwright/test";
import prisma from "../../src/lib/db";
import { fixture } from "../fixture";

test("doctor reviews and updates only the selected patient and manages visits", async ({ browser }) => {
  test.setTimeout(120000);
  const { patient, doctor, password, cleanup } = await fixture();
  const page = await browser.newPage({ baseURL: "http://127.0.0.1:3107" });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const field = (name: string) => page.locator('[name="' + name + '"]');
  const fits = async () => expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  const second = await prisma.user.create({ data: {
    name: "Second patient", role: "patient", email: "second" + patient.email, password: patient.password,
    administrationId: doctor.administrationId,
    patientProfile: { create: { age: 38, gender: "female", administrationId: doctor.administrationId,
      assignedDoctorId: doctor.doctorProfile!.id } }
  } });
  try {
    await page.goto("/login");
    await page.locator("#email").fill(doctor.email);
    await page.locator("#password").fill(password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL("**/doctor/dashboard");
    await expect(page.getByText("Second patient")).toBeVisible();
    await expect(page.getByRole("navigation")).not.toContainText(/Analytics|Clinical Assist|Messages/);
    await fits();
    const seed = await page.request.post("/api/predictions", { data: {
      targetPatientUserId: patient.id, age: 55, sex: 0, chest_pain_type: 2, resting_bp: 121,
      cholesterol: 199, fasting_blood_sugar: 0, resting_ecg: 2, max_heart_rate: 140,
      exercise_angina: 1, oldpeak: 0, st_slope: 3, ca: 0, thal: 2
    } });
    expect((await seed.json()).savedToDatabase).toBe(true);
    await page.getByRole("link", { name: "Patients", exact: true }).click();
    const row = page.getByRole("article").filter({ hasText: patient.email }).first();
    await page.getByRole("searchbox").fill(patient.name);
    await row.getByText("View Patient").click();
    await button("View Results").click();
    await expect(page.getByText("Assessment results", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").getByText("Launch Assessment").click();
    await expect(page.getByLabel("Patient", { exact: true })).toHaveValue(patient.id);
    for (const [name, value] of Object.entries({
      age: "55", gender: "female", chestPain: "atypical", bloodPressure: "121", cholesterol: "199",
      restingEcg: "lv-hypertrophy", maxHeartRate: "140", oldpeak: "0", stSlope: "downsloping", ca: "0", thal: "2"
    })) await expect(field(name)).toHaveValue(value);
    await expect(page.locator('button[aria-pressed=true]')).toHaveCount(2);
    await field("bloodPressure").fill("134");
    await button("Calculate and Save").click();
    await expect(page.getByText(/Assessment saved. Previous/)).toBeVisible({ timeout: 15000 });
    await page.reload();
    await expect(field("bloodPressure")).toHaveValue("134");
    const records = await prisma.predictionRecord.findMany({ where: { userId: patient.id }, orderBy: { createdAt: "asc" } });
    expect(records.map(r => r.trestbps)).toEqual([121, 134]);
    expect(records[1]).toMatchObject({ fbs: 0, exang: 1, restecg: 2, ca: 0, oldpeak: 0 });
    await button("Start New Assessment").click();
    await expect(field("bloodPressure")).toHaveValue("");
    await page.setViewportSize({ width: 375, height: 800 });
    await fits();
    await button("Load Latest Assessment").click();
    await expect(field("bloodPressure")).toHaveValue("134");
    await page.getByLabel("Patient", { exact: true }).selectOption(second.id);
    await expect(page.getByText("No previous assessment", { exact: true })).toBeVisible();
    await expect(field("age")).toHaveValue("38");
    await expect(field("bloodPressure")).toHaveValue("");
    await field("bloodPressure").fill("132");
    await field("cholesterol").fill("190");
    await field("maxHeartRate").fill("145");
    await field("oldpeak").fill("1.1");
    await field("restingEcg").selectOption("normal");
    await field("stSlope").selectOption("flat");
    await field("chestPain").selectOption("typical");
    await field("ca").selectOption("1");
    await field("thal").selectOption("1");
    await page.locator('button[aria-pressed]').first().click();
    await page.locator('button[aria-pressed]').last().click();
    await button("Calculate and Save").click();
    await expect(page.getByText(/Assessment saved. Previous/)).toBeVisible({ timeout: 15000 });
    await fits();
    expect(await prisma.predictionRecord.count({ where: { userId: second.id } })).toBe(1);
    expect(await prisma.predictionRecord.count({ where: { userId: patient.id } })).toBe(2);
    // A failed history request must never be interpreted as a first assessment.
    await page.route("**/api/patient/history?userId=*", route => route.fulfill({ status: 503 }), { times: 1 });
    await page.goto("/prediction?patientUserId=" + patient.id);
    await expect(button("Try again")).toBeVisible();
    await expect(field("age")).toHaveCount(0);
    await button("Try again").click();
    await expect(field("bloodPressure")).toHaveValue("134");
    await page.goto("/prediction?patientUserId=" + doctor.id);
    await expect(page.getByText(/Check your connection and patient assignment/)).toBeVisible();
    await expect(field("age")).toHaveCount(0);
    await page.setViewportSize({ width: 820, height: 1000 });
    await page.goto("/doctor/dashboard");
    await expect(page.getByText("Second patient")).toBeVisible();
    await fits();
    await page.setViewportSize({ width: 375, height: 800 });
    await fits();
    await button("Open menu").click();
    await page.getByRole("link", { name: "Appointments", exact: true }).click();
    await button("Book Appointment").click();
    await field("patientId").selectOption(patient.patientProfile!.id);
    await field("date").fill(new Date(Date.now() + 172800000).toISOString().slice(0, 10));
    await field("time").fill("10:00");
    await button("Confirm booking").click();
    await expect(page.getByText("Appointment booked.")).toBeVisible();
    await page.reload();
    await button("Start visit").click();
    await button("Complete visit").click();
    await expect(page.getByText("completed", { exact: true })).toBeVisible();
    await fits();
    await page.goto("/doctor/profile");
    await field("phone").fill("1234567890");
    await button("Save changes").click();
    await expect(page.getByText("Profile saved.")).toBeVisible();
    await page.reload();
    await expect(field("phone")).toHaveValue("1234567890");
    await page.goto("/doctor/settings");
    await page.getByRole("checkbox").uncheck();
    await button("Save changes").click();
    await expect(page.getByText("Settings saved.")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("checkbox")).not.toBeChecked();
  } finally {
    await page.close();
    await prisma.user.delete({ where: { id: second.id } });
    await cleanup();
  }
});
