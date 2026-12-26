import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fixture } from "../fixture";

const base = "http://127.0.0.1:3107";
test("assigned care workflow and live alerts", async ({ browser }) => {
  test.setTimeout(120000);
  const { patient, doctor, password, cleanup } = await fixture();
  const p = await browser.newPage({ baseURL: base });
  const d = await browser.newPage({ baseURL: base });
  async function login(page: Page, account: { role: string, email: string }) {
    await page.goto("/login");
    await page.locator("#email").fill(account.email);
    await page.locator("#password").fill(password);
    await page.locator('button[type="submit"]').click();
    await page.waitForURL("**/" + account.role + "/dashboard", { timeout: 15000 });
    await expect(page.getByText("Live", { exact: true }).first()).toBeVisible({ timeout: 15000 });
  }
  try {
    await login(p, patient);
    await login(d, doctor);
    expect((await p.request.get("/api/admin/logs")).status()).toBe(403);
    expect((await d.request.get("/api/management/appointments")).status()).toBe(403);
    const clinical = await p.request.post("/api/predictions", {
      data: {
        age: 68, sex: 1, chest_pain_type: 4, resting_bp: 170, cholesterol: 290, fasting_blood_sugar: 1,
        resting_ecg: 2, max_heart_rate: 105, exercise_angina: 1, oldpeak: 3.4, st_slope: 3, ca: 3, thal: 3
      }
    });
    expect(clinical.status()).toBe(200);
    expect((await clinical.json()).savedToDatabase).toBe(true);
    await expect(d.getByText(/High-risk or abnormal assessment/)).toBeVisible({ timeout: 10000 });
    const ecg = await p.request.post("/api/predictions/ecg", {
      multipart: {
        modality: "holter", file: {
          name: "beat.csv", mimeType: "text/csv", buffer: readFileSync("test_samples/sample_beat_v.csv")
        }
      }
    });
    expect(ecg.status()).toBe(200);
    const savedEcg=await ecg.json();
    expect(savedEcg.savedToDatabase).toBe(true);
    expect(savedEcg.clinical_recommendation).toBeTruthy();
    await d.goto("/doctor/reports");
    await d.getByRole("button", { name: "View", exact: true }).first().click();
    await d.getByPlaceholder("Clinical notes").fill("Test attestation");
    await d.getByRole("button", { name: /Sign selected/ }).click();
    await expect(d.locator("#clinical-printable-report")).toContainText("Test attestation");
    const history=await (await p.request.get("/api/patient/history")).json();
    expect(history.ecgRecords[0].aiRecommendation).toBe(savedEcg.clinical_recommendation);
    expect(history.ecgRecords[0].clinicalNotes).toBe("Test attestation");
    await p.goto("/patient/reports");
    await p.getByRole("button", { name: "View", exact: true }).first().click();
    await p.locator("select").last().selectOption({ index: 1 });
    await expect(p.locator("#clinical-printable-report")).toContainText("Test attestation");
    await p.emulateMedia({ media: "print" });
    await expect(p.locator("#clinical-report-print")).toBeVisible();
    await p.emulateMedia({ media: "screen" });
    const download = p.waitForEvent("download", { timeout: 20000 });
    await p.getByRole("button", { name: "Download PDF" }).click();
    expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
    await d.goto("/doctor/messages");
    await p.goto("/patient/messages");
    await expect(p.getByRole("textbox", { name: "Message", exact: true })).toBeVisible();
    await d.getByRole("textbox", { name: "Message", exact: true }).fill("Follow-up scheduled");
    await d.getByRole("button", { name: "Send", exact: true }).click();
    await expect(p.getByRole("log")).toContainText("Follow-up scheduled", { timeout: 10000 });
    await p.goto("/prediction");
    await p.getByText("12-Lead ECG Analysis", { exact: true }).click();
    await p.getByText("Wearable & Holter Monitor").click({ timeout: 5000 });
    await p.getByText("Start simulation").click({ timeout: 8000 });
    await expect(p.getByText(/Normal \d+ .*Ectopic/)).toContainText(/%/, { timeout: 10000 });
  } finally {
    await p.close(); await d.close(); await cleanup();
  }
});
