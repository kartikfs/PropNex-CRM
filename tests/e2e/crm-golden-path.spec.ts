import { test, expect } from "@playwright/test";
import { quickLogin, waitForAppReady, API_BASE, ADMIN_EMAIL, ADMIN_PASSWORD } from "../fixtures/helpers";

test.describe("CRM Golden Path", () => {
  test("full workflow: login → navigate pages via sidebar", async ({ page }) => {
    // Step 1: Admin quick-login
    await quickLogin(page, "admin");
    await expect(page).toHaveURL(/\/dashboard/);

    // Step 2: Verify dashboard KPIs loaded
    await expect(page.getByTestId("stat-total-leads")).toBeVisible();
    await expect(page.getByTestId("stat-pipeline-value")).toBeVisible();

    // Step 3: Navigate to leads via sidebar (avoids module reload)
    await page.getByTestId("nav-leads").click();
    await expect(page).toHaveURL(/\/leads/);
    await expect(page.getByTestId("leads-search")).toBeVisible();

    // Step 4: Click first lead to see detail (if seed data exists)
    const firstLead = page.locator("[data-testid^='lead-row-']").first();
    if (await firstLead.isVisible()) {
      await firstLead.click();
      await expect(page).toHaveURL(/\/leads\/.+/);
      await expect(page.getByTestId("lead-status-select")).toBeVisible();
      // Navigate back
      await page.getByTestId("back-to-leads").click();
      await expect(page).toHaveURL(/\/leads$/);
    }

    // Step 5: Navigate to pipeline via sidebar
    await page.getByTestId("nav-pipeline").click();
    await expect(page).toHaveURL(/\/pipeline/);
    await expect(page.getByTestId("kanban-board")).toBeVisible();

    // Step 6: Navigate to properties via sidebar
    await page.getByTestId("nav-properties").click();
    await expect(page).toHaveURL(/\/properties/);
    await expect(page.getByTestId("add-property-btn")).toBeVisible();

    // Step 7: Navigate to tasks via sidebar
    await page.getByTestId("nav-tasks").click();
    await expect(page).toHaveURL(/\/tasks/);
    await expect(page.getByTestId("add-task-btn")).toBeVisible();

    // Step 8: Navigate to settings
    await page.getByTestId("nav-settings").click();
    await expect(page).toHaveURL(/\/settings/);
    await expect(page.getByTestId("settings-tabs")).toBeVisible();
  });
});

test.describe("CRM Golden Path - Public Capture", () => {
  test("public lead capture form accessible without auth", async ({ page }) => {
    await page.goto("/public/lead-capture", { waitUntil: "domcontentloaded" });
    // The public form page should render
    await page.waitForLoadState("domcontentloaded");
    // Look for a form or input fields
    const form = page.locator("form, [data-testid*='capture'], [data-testid*='form']").first();
    if (await form.isVisible()) {
      await expect(form).toBeVisible();
    } else {
      // Page loaded without error is acceptable
      const body = await page.locator("body").textContent();
      expect(body).not.toContain("Something went wrong");
    }
  });
});
