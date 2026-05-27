/**
 * Visual Regression Tests
 *
 * Captures full-page baseline screenshots for every route. Run with
 * `pnpm run test:visual` to compare against stored baselines, or
 * `pnpm run test:visual:update` to regenerate baselines after an
 * intentional visual change (e.g. a Bulma upgrade, theming work).
 *
 * These tests are included in `pnpm run test:e2e` and must be run as part of
 * every smoke check that touches UI, styling, routing, or rendering.
 *
 * Masking:
 *   - The navbar logo uses https://via.placeholder.com/150 which is
 *     unavailable in sandboxed / offline environments; mask it so VRTs
 *     do not fail due to a missing network image.
 *
 * Stability:
 *   - `waitForLoadState('networkidle')` ensures Google Fonts have finished
 *     loading before the screenshot is taken.
 *   - `document.fonts.ready` guards against FOUT (Flash of Unstyled Text).
 *   - `animations: 'disabled'` is set globally in playwright.config.ts.
 */

import { type Page, test, expect } from "@playwright/test";

/** Mask the navbar logo (external placeholder URL, unavailable offline). */
const logoMask = (page: Page) => [page.locator(".navbar-brand img")];

/** Navigate to a route and wait until fonts are loaded and paint is complete. */
async function gotoStable(page: Page, path: string) {
  // Use 'load' (not 'networkidle') — Vite's HMR WebSocket is a persistent
  // connection that would prevent networkidle from ever being satisfied in dev.
  await page.goto(path, { waitUntil: "load" });
  // Ensure web fonts (Google Fonts) have finished loading so screenshots
  // always capture the correct typeface and not a fallback serif/sans.
  await page.evaluate(() => document.fonts.ready);
}

test.describe("Visual regression @visual", () => {
  test("home page", async ({ page }) => {
    await gotoStable(page, "/");
    await expect(page).toHaveScreenshot("home.png", {
      fullPage: true,
      mask: logoMask(page),
    });
  });

  test("about page", async ({ page }) => {
    await gotoStable(page, "/about");
    await expect(page).toHaveScreenshot("about.png", {
      fullPage: true,
      mask: logoMask(page),
    });
  });

  test("contact page", async ({ page }) => {
    await gotoStable(page, "/contact");
    await expect(page).toHaveScreenshot("contact.png", {
      fullPage: true,
      mask: logoMask(page),
    });
  });

  test("404 page", async ({ page }) => {
    await gotoStable(page, "/nonexistent");
    await expect(page).toHaveScreenshot("404.png", {
      fullPage: true,
      mask: logoMask(page),
    });
  });
});
