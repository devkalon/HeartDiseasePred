import { test, expect } from "@playwright/test";
import prisma from "../../src/lib/db";
import { fixture } from "../fixture";

test("patient can revisit results and manage appointments on desktop and mobile", async ({ browser }) => {
  test.setTimeout(120000);
  const { patient, doctor, password, cleanup } = await fixture();
  const page = await browser.newPage({ baseURL: "http://127.0.0.1:3107" });
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const widthFits = async () => expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  try {
    await page.goto("/login");
    await page.locator("#email").fill(patient.email);
    await page.locator("#password").fill(password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL("**/patient/dashboard");
    await expect(page.getByText("No saved assessments yet")).toBeVisible();
    await expect(page.getByRole("navigation")).not.toContainText(/Messages|Care Plan|Health Assistant|What Drives Your Score/);
    await expect(page.getByRole("link", { name: "New Risk Assessment" })).toHaveAttribute("href", "/prediction");
    await widthFits();

    const assess = async (age: number) => {
      const response = await page.request.post("/api/predictions", { data: {
        age, sex: 0, chest_pain_type: 2, resting_bp: 125, cholesterol: 199, fasting_blood_sugar: 0,
        resting_ecg: 0, max_heart_rate: 145, exercise_angina: 0, oldpeak: 1, st_slope: 2, ca: 0, thal: 1,
      } });
      expect((await response.json()).savedToDatabase).toBe(true);
    };
    await assess(50);
    await expect(button("View Full Results")).toBeVisible({ timeout: 12000 });
    await assess(51);
    await page.reload();
    await button("View Full Results").click();
    await expect(page.getByRole("dialog").locator("input[readonly]")).toHaveCount(13);
    await expect(page.getByLabel("Age", { exact: true })).toHaveValue("51");
    await expect(page.getByLabel("Major vessels")).toHaveValue("0");
    await button("Close").click();
    await button("View Results").click();
    await expect(page.getByLabel("Age", { exact: true })).toHaveValue("50");
    await button("Close").click();
    await page.setViewportSize({ width: 820, height: 1024 });
    await widthFits();
    await page.setViewportSize({ width: 390, height: 844 });
    await widthFits();
    await expect(page.locator("body")).not.toContainText(/\\u[0-9a-f]{4}/);
    await button("Open menu").click();
    await expect(page.getByRole("dialog")).not.toContainText(/Messages|Care Plan|Health Assistant|What Drives Your Score/);
    await page.keyboard.press("Escape");
    await button("View Full Results").click();
    await expect(page.getByLabel("Age", { exact: true })).toHaveValue("51");
    await widthFits();
    await button("Close").click();

    const day = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    await button("Schedule Appointment").click();
    await page.getByLabel("Date", { exact: true }).fill(day);
    await page.getByLabel("Appointment type").selectOption("ECG Review");
    await page.getByLabel("Available time").selectOption("09:00 AM");
    await button("Book Appointment").click();
    await expect(page.getByText(/Appointment booked with/)).toBeVisible();
    const duplicate = await page.request.post("/api/appointments", {
      data: { doctorId: doctor.id, date: day, time: "09:00" }
    });
    expect(duplicate.status()).toBe(409);
    await page.reload();
    await expect(page.getByText(/09:00 AM/)).toBeVisible();
    await page.getByText("See Details").click();
    await button("Reschedule").click();
    await page.getByLabel("Available time").selectOption("10:00 AM");
    await expect(page.getByRole("option", { name: "09:00 AM" })).toHaveCount(0);
    await button("Save changes").click();
    await expect(page.getByText(/Appointment rescheduled/)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/10:00 AM/)).toBeVisible();
    await page.getByText("See Details").click();
    await button("Cancel appointment").click();
    await button("Yes, cancel").click();
    await expect(page.getByText("Appointment cancelled.")).toBeVisible();
    await page.getByRole("link", { name: "View history" }).click();
    await page.waitForURL("**/patient/appointments");
    await page.reload();
    await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
    await expect(page.getByText("You have no upcoming appointments.")).toBeVisible();
    await widthFits();

    const baseVisit = {
      patientId: patient.patientProfile!.id, doctorId: doctor.id, administrationId: patient.administrationId,
      time: "03:00 PM", type: "Follow-up",
    };
    await prisma.appointment.createMany({ data: [
      { ...baseVisit, date: new Date("2020-05-02"), status: "completed" },
      { ...baseVisit, date: new Date(day), status: "pending" },
    ] });
    await page.reload();
    await expect(page.getByText("Pending", { exact: true })).toBeVisible();
    await expect(page.getByText("Completed", { exact: true })).toBeVisible();
    await page.goto("/patient/history");
    await expect(button("View Results")).toHaveCount(2);
    await button("View Results").last().click();
    await expect(page.getByLabel("Age", { exact: true })).toHaveValue("50");
    await button("Close").click();
    await page.route("**/api/patient/history?*", route => route.fulfill({ status: 500 }));
    await page.reload();
    await expect(page.getByText(/load your results/)).toBeVisible();
    await page.unroute("**/api/patient/history?*");
    await button("Try again").click();
    await expect(button("View Results")).toHaveCount(2);
    for (const retired of ["assistant", "xai", "messages", "recommendations"]) {
      await page.goto("/patient/" + retired);
      await expect(page).toHaveURL(/patient\/dashboard$/);
    }
  } finally {
    await page.close();
    await cleanup();
  }
});
