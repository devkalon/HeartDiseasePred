import { test, expect, type Page } from "@playwright/test";
import prisma from "../../src/lib/db";
import { fixture } from "../fixture";

const baseURL = "http://127.0.0.1:3107";

async function checkLayout(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("h1").first(), path).toBeVisible({ timeout: 12000 });
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 860 });
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const overflow = await page.evaluate(() => {
      const extra = document.documentElement.scrollWidth - window.innerWidth;
      if (extra < 2) return "";
      const wide = [...document.querySelectorAll("body *")].filter(el =>
        el.getBoundingClientRect().right > window.innerWidth + 1 && !el.closest(".overflow-x-auto,.overflow-auto"));
      return extra + "px " + wide.slice(0, 3).map(el => el.tagName + "." + el.getAttribute("class")?.slice(0, 60)).join(", ");
    });
    expect.soft(overflow, path + " at " + width).toEqual("");
  }
}

test("public navigation and forms fit phones, tablets and desktops", async ({ browser }) => {
  test.setTimeout(150000);
  const page = await browser.newPage({ baseURL });
  try {
    for (const path of ["/", "/login", "/register", "/forgot-password", "/prediction", "/about", "/contact", "/research", "/technology", "/analytics", "/education"]) {
      await checkLayout(page, path);
    }
    await page.setViewportSize({ width: 700, height: 850 });
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("link", { name: "Sign in", exact: true }).first()).toBeVisible();
  } finally {
    await page.close();
  }
});

test("staff menus and hospital summaries use the signed-in account", async ({ browser }) => {
  test.setTimeout(180000);
  const { doctor, patient, password, cleanup } = await fixture();
  const routes = {
    management: ["dashboard", "appointments", "patients", "reports", "departments", "doctors", "settings", "billing"],
    admin: ["dashboard", "users", "models", "datasets", "logs", "settings", "server"]
  };
  try {
    for (const [role, sections] of Object.entries(routes)) {
      const user = await prisma.user.create({ data: {
        role, name: "Test staff", email: role + patient.email, password: doctor.password,
        administrationId: doctor.administrationId,
      } });
      const page = await browser.newPage({ baseURL });
      try {
        await page.goto("/login");
        await page.locator("#email").fill(user.email);
        await page.locator("#password").fill(password);
        await page.locator('button[type="submit"]').click();
        await page.waitForURL("**/" + role + "/dashboard", { timeout: 15000 });
        await page.setViewportSize({ width: 390, height: 840 });
        await page.getByRole("button", { name: "Open menu" }).click();
        await expect(page.getByRole("dialog").getByText("Settings")).toBeVisible();
        for (const section of sections) {
          await checkLayout(page, "/" + role + "/" + section);
          if (role === "management" && ["patients", "reports"].includes(section)) {
            await expect(page.locator("dd").first()).toHaveText("1");
            await expect(page.locator("body")).not.toContainText(patient.name);
          }
        }
      } finally {
        await page.close();
        await prisma.user.delete({ where: { id: user.id } });
      }
    }
  } finally {
    await cleanup();
  }
});
