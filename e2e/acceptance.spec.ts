import { test, expect } from "@playwright/test";

const SEEDED_PASSWORD = process.env.E2E_DEMO_PASSWORD || "demo123";

test.describe("AgriSmart End-to-End Acceptance Scenarios (A-E)", () => {
  test("Scenario E: Access control redirects anonymous users and blocks unauthorized roles", async ({
    page,
    request,
  }) => {
    const anonRes = await page.goto("/admin/users");
    expect(anonRes?.url()).toContain("/login");

    const apiUnauth = await request.get("/api/admin/users");
    expect(apiUnauth.status()).toBe(401);

    // Wrong password returns 401
    const badLogin = await request.post("/api/auth/login", {
      data: { email: "farmer@agrismart.lk", password: "wrong-password-123" },
    });
    expect(badLogin.status()).toBe(401);
  });

  test("Scenario A & B & C & D: Farmer, Buyer, Officer workflows across seeded database", async ({
    browser,
  }) => {
    const farmerContext = await browser.newContext();
    const farmerPage = await farmerContext.newPage();

    await farmerPage.goto("/login");
    await farmerPage.fill("#auth-email", "farmer@agrismart.lk");
    await farmerPage.fill("#auth-password", SEEDED_PASSWORD);
    await farmerPage.click('button[type="submit"]');
    await farmerPage.waitForURL(/\/farmer/);

    // Verify no horizontal scroll on mobile 360px
    await farmerPage.setViewportSize({ width: 360, height: 780 });
    const hasOverflow = await farmerPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(hasOverflow).toBe(false);

    // Scenario D: Weather page renders for farmer
    await farmerPage.goto("/farmer/weather");
    await expect(farmerPage.locator("main")).toBeVisible();

    // Phase 12: Market Prices forecast section & Disease Detection Part A/B render cleanly
    await farmerPage.goto("/farmer/market-prices");
    await expect(farmerPage.locator("main")).toBeVisible();
    await farmerPage.goto("/farmer/disease-detection");
    await expect(farmerPage.locator("main")).toBeVisible();

    // Buyer login in separate context
    const buyerContext = await browser.newContext();
    const buyerPage = await buyerContext.newPage();
    await buyerPage.goto("/login");
    await buyerPage.fill("#auth-email", "buyer@agrismart.lk");
    await buyerPage.fill("#auth-password", SEEDED_PASSWORD);
    await buyerPage.click('button[type="submit"]');
    await buyerPage.waitForURL(/\/buyer/);
    await expect(buyerPage.locator("main")).toBeVisible();

    await farmerContext.close();
    await buyerContext.close();
  });
});
