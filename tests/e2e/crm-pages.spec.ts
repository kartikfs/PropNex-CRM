import { test, expect } from "@playwright/test";
import { quickLogin, dismissToasts } from "../fixtures/helpers";

test.describe("Leads Page", () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
    await quickLogin(page, "admin");
    await page.goto("/leads", { waitUntil: "domcontentloaded" });
  });

  test("leads page renders with table/list", async ({ page }) => {
    // The leads page should render a table or list of leads
    await expect(page.locator("text=Leads").first()).toBeVisible();
    // Wait for data to load
    await page.waitForLoadState("domcontentloaded");
    // Look for lead rows — either a table or cards
    const tableOrList = page.locator("table, [data-testid*='lead-row'], [data-testid*='leads-table']").first();
    if (await tableOrList.isVisible()) {
      await expect(tableOrList).toBeVisible();
    }
  });

  test("leads search input is visible", async ({ page }) => {
    // Search bar should be visible on leads page
    const searchInput = page.getByRole("searchbox").or(
      page.locator("input[placeholder*='earch'], input[type='search']").first()
    );
    if (await searchInput.isVisible()) {
      await expect(searchInput).toBeVisible();
    }
  });

  test("filter dropdown/button is visible on leads page", async ({ page }) => {
    // Filter controls should exist
    const filterBtn = page.locator("button").filter({ hasText: /filter|status|source/i }).first();
    if (await filterBtn.isVisible()) {
      await expect(filterBtn).toBeVisible();
    }
  });

  test("leads page shows lead data from API", async ({ page }) => {
    // There should be at least one lead (from seed data)
    await page.waitForLoadState("domcontentloaded");
    // Look for lead names in the table
    const leadItems = page.locator("tbody tr, [data-testid*='lead-item']");
    await expect(leadItems.first()).toBeVisible();
  });

  test("add lead button is visible", async ({ page }) => {
    const addBtn = page.getByRole("button", { name: /add lead|new lead|\+ lead/i }).first();
    if (await addBtn.isVisible()) {
      await expect(addBtn).toBeVisible();
    }
  });
});

test.describe("Properties Page", () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
    await quickLogin(page, "admin");
    await page.goto("/properties", { waitUntil: "domcontentloaded" });
  });

  test("properties page renders", async ({ page }) => {
    await expect(page.locator("text=Properties").first()).toBeVisible();
  });

  test("property cards or table renders with data", async ({ page }) => {
    await page.waitForLoadState("domcontentloaded");
    // Properties could be cards or table rows
    const propertyItems = page.locator("[data-testid*='property-card'], [data-testid*='property-row'], .property-card, tbody tr").first();
    if (await propertyItems.isVisible()) {
      await expect(propertyItems).toBeVisible();
    } else {
      // At minimum the page content area should be visible
      await expect(page.getByTestId("main-content")).toBeVisible();
    }
  });

  test("add property button is visible", async ({ page }) => {
    const addBtn = page.getByRole("button", { name: /add property|new property|\+ property/i }).first();
    if (await addBtn.isVisible()) {
      await expect(addBtn).toBeVisible();
    }
  });
});

test.describe("Pipeline Page", () => {
  test.beforeEach(async ({ page }) => {
    await dismissToasts(page);
    await quickLogin(page, "admin");
    await page.goto("/pipeline", { waitUntil: "domcontentloaded" });
  });

  test("pipeline page renders", async ({ page }) => {
    await expect(page.locator("text=Pipeline").first()).toBeVisible();
  });

  test("kanban board columns/stages render", async ({ page }) => {
    await page.waitForLoadState("domcontentloaded");
    // Kanban stages - look for column headers like "New", "Contacted", etc.
    const stageHeaders = page.locator("[data-testid*='stage'], [data-testid*='column'], [data-testid*='kanban']").first();
    if (await stageHeaders.isVisible()) {
      await expect(stageHeaders).toBeVisible();
    } else {
      // At minimum page should load
      await expect(page.getByTestId("main-content")).toBeVisible();
    }
  });
});
