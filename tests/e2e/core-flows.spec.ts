import { test, expect } from "@playwright/test";
import { quickLogin, dismissToasts, ADMIN_EMAIL, ADMIN_PASSWORD } from "../fixtures/helpers";

test.describe("Login Page", () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
  });

  test("login page renders with all form elements", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("auth-tabs")).toBeVisible();
    await expect(page.getByTestId("tab-login")).toBeVisible();
    await expect(page.getByTestId("tab-register")).toBeVisible();
    await expect(page.getByTestId("input-email")).toBeVisible();
    await expect(page.getByTestId("input-password")).toBeVisible();
    await expect(page.getByTestId("submit-auth-button")).toBeVisible();
    await expect(page.getByTestId("forgot-password-link")).toBeVisible();
  });

  test("quick demo login buttons are visible", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("quick-login-admin")).toBeVisible();
    await expect(page.getByTestId("quick-login-manager")).toBeVisible();
    await expect(page.getByTestId("quick-login-agent")).toBeVisible();
  });

  test("admin quick login redirects to dashboard", async ({ page }) => {
    await quickLogin(page, "admin");
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("form login with valid credentials redirects to dashboard", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await page.getByTestId("input-email").fill(ADMIN_EMAIL);
    await page.getByTestId("input-password").fill(ADMIN_PASSWORD);
    await page.getByTestId("submit-auth-button").click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("wrong password stays on login page", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await page.getByTestId("input-email").fill(ADMIN_EMAIL);
    await page.getByTestId("input-password").fill("badpassword");
    await page.getByTestId("submit-auth-button").click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("forgot password link navigates", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded" });
    await page.getByTestId("forgot-password-link").click();
    await expect(page).toHaveURL(/\/forgot-password/);
  });

  test("unauthenticated user redirected from dashboard", async ({ page }) => {
    await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Sidebar Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
    await quickLogin(page, "admin");
  });

  test("all nav items visible and clickable", async ({ page }) => {
    const navItems = [
      "nav-dashboard",
      "nav-leads",
      "nav-properties",
      "nav-pipeline",
      "nav-tasks",
      "nav-activities",
      "nav-workflows",
      "nav-team",
      "nav-feed-connector",
      "nav-settings",
      "nav-admin",
    ];
    for (const testId of navItems) {
      await expect(page.getByTestId(testId)).toBeVisible();
    }
  });

  test("navigate to leads page", async ({ page }) => {
    await page.getByTestId("nav-leads").click();
    await expect(page).toHaveURL(/\/leads/);
  });

  test("navigate to properties page", async ({ page }) => {
    await page.getByTestId("nav-properties").click();
    await expect(page).toHaveURL(/\/properties/);
  });

  test("navigate to pipeline page", async ({ page }) => {
    await page.getByTestId("nav-pipeline").click();
    await expect(page).toHaveURL(/\/pipeline/);
  });

  test("navigate to tasks page", async ({ page }) => {
    await page.getByTestId("nav-tasks").click();
    await expect(page).toHaveURL(/\/tasks/);
  });
});
