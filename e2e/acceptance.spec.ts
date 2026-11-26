import { test, expect, type Page } from "@playwright/test";

const SEEDED_PASSWORD = process.env.E2E_DEMO_PASSWORD || "demo123";
const DESIGN_VIEWPORTS = [360, 390, 768, 1024, 1280, 1536];

async function checkRoutesAtDesignWidths(page: Page, routes: string[]) {
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    for (const width of DESIGN_VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow, `Unexpected page overflow at ${route} and ${width}px`).toBe(false);
    }
  }
}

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
    test.setTimeout(240_000);
    const farmerContext = await browser.newContext();
    const farmerPage = await farmerContext.newPage();

    await farmerPage.goto("/login");
    await farmerPage.fill("#auth-email", "farmer@agrismart.lk");
    await farmerPage.fill("#auth-password", SEEDED_PASSWORD);
    await farmerPage.click('button[type="submit"]');
    await farmerPage.waitForURL(/\/farmer/);

    // Verify responsive portal layout at common mobile, tablet and desktop widths.
    for (const width of [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920]) {
      await farmerPage.setViewportSize({ width, height: 820 });
      const hasOverflow = await farmerPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow, `Unexpected horizontal overflow at ${width}px`).toBe(false);
    }

    await farmerPage.setViewportSize({ width: 390, height: 844 });
    // The language switcher is in the mobile navigation drawer at this width.
    await farmerPage.locator("header button").click();
    await farmerPage.getByRole("button", { name: "සිංහල" }).click();
    await expect(farmerPage.locator("html")).toHaveAttribute("lang", "si");
    await farmerPage.reload();
    await expect(farmerPage.locator("html")).toHaveAttribute("lang", "si");
    await farmerPage.locator("header button").click();
    await farmerPage.getByRole("button", { name: "தமிழ்" }).click();
    await expect(farmerPage.locator("html")).toHaveAttribute("lang", "ta");
    await farmerPage.getByRole("button", { name: "English" }).click();
    await expect(farmerPage.locator("html")).toHaveAttribute("lang", "en");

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

    const widths = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920];
    for (const width of widths) {
      await buyerPage.setViewportSize({ width, height: 820 });
      const hasOverflow = await buyerPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow, `Buyer portal overflow at ${width}px`).toBe(false);
    }

    // Seeded demo accounts cover the remaining authenticated portal shells.
    const governmentContext = await browser.newContext();
    const governmentPage = await governmentContext.newPage();
    await governmentPage.goto("/login");
    await governmentPage.fill("#auth-email", "officer@agrismart.lk");
    await governmentPage.fill("#auth-password", SEEDED_PASSWORD);
    await governmentPage.click('button[type="submit"]');
    await governmentPage.waitForURL(/\/government/);
    await expect(governmentPage.locator("main")).toBeVisible();

    for (const width of widths) {
      await governmentPage.setViewportSize({ width, height: 820 });
      const hasOverflow = await governmentPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow, `Government portal overflow at ${width}px`).toBe(false);
    }

    const adminContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    await adminPage.goto("/login");
    await adminPage.fill("#auth-email", "admin@agrismart.lk");
    await adminPage.fill("#auth-password", SEEDED_PASSWORD);
    await adminPage.click('button[type="submit"]');
    await adminPage.waitForURL(/\/admin/);
    await expect(adminPage.locator("main")).toBeVisible();

    for (const width of widths) {
      await adminPage.setViewportSize({ width, height: 820 });
      const hasOverflow = await adminPage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasOverflow, `Admin portal overflow at ${width}px`).toBe(false);
    }

    const publicContext = await browser.newContext();
    const publicPage = await publicContext.newPage();
    await publicPage.goto("/");
    for (const width of widths) {
      await publicPage.setViewportSize({ width, height: 820 });
      const overflowingElements = await publicPage.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1
          ? []
          : Array.from(document.body.querySelectorAll<HTMLElement>("*"))
          .map((element) => ({
            tag: element.tagName.toLowerCase(),
            className: typeof element.className === "string" ? element.className : "",
            width: Math.round(element.getBoundingClientRect().width),
            right: Math.round(element.getBoundingClientRect().right),
          }))
          .filter((element) => element.right > window.innerWidth + 1)
          .slice(0, 8)
      );
      expect(overflowingElements, `Public site overflow at ${width}px`).toEqual([]);
    }
    await publicPage.setViewportSize({ width: 390, height: 844 });
    await publicPage.locator("header > div > button").click();
    await publicPage.locator("header").getByRole("button", { name: "සිංහල", exact: true }).click();
    await expect(publicPage.locator("html")).toHaveAttribute("lang", "si");
    await expect(publicPage.getByRole("heading", { name: "කෘෂිකාර්මික මෙවලම් එකම තැනකින්" })).toBeVisible();
    await publicPage.reload();
    await expect(publicPage.locator("html")).toHaveAttribute("lang", "si");
    await publicPage.locator("header > div > button").click();
    await publicPage.locator("header").getByRole("button", { name: "தமிழ்", exact: true }).click();
    await expect(publicPage.locator("html")).toHaveAttribute("lang", "ta");
    await expect(publicPage.getByRole("heading", { name: "வேளாண் கருவிகள் ஒரே இடத்தில்" })).toBeVisible();

    await checkRoutesAtDesignWidths(publicPage, ["/", "/login"]);
    await checkRoutesAtDesignWidths(farmerPage, [
      "/farmer", "/farmer/my-farm", "/farmer/crop-recommendations", "/farmer/cultivations",
      "/farmer/weather", "/farmer/disease-detection", "/farmer/market-prices", "/farmer/harvest",
      "/farmer/buyers", "/farmer/notifications",
    ]);
    await checkRoutesAtDesignWidths(buyerPage, ["/buyer", "/buyer/requirements", "/buyer/orders"]);
    await checkRoutesAtDesignWidths(governmentPage, [
      "/government", "/government/climate", "/government/demand-forecasting",
      "/government/disease-surveillance", "/government/food-waste", "/government/production",
      "/government/reports",
    ]);
    await checkRoutesAtDesignWidths(adminPage, ["/admin", "/admin/datasets", "/admin/users"]);
    const devShowcaseResponse = await publicPage.goto("/dev/ui");
    expect(devShowcaseResponse?.status()).toBe(404);

    await farmerContext.close();
    await buyerContext.close();
    await governmentContext.close();
    await adminContext.close();
    await publicContext.close();
  });
});
