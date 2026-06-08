import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["html"], ["list"]] : "html",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    // Stable viewport for consistent screenshots across platforms.
    viewport: { width: 1280, height: 900 },
  },
  expect: {
    toHaveScreenshot: {
      // Disable CSS animations and transitions before capturing so VRTs are
      // not affected by in-progress transitions.
      animations: "disabled",
      // Allow up to 1 % pixel difference to tolerate sub-pixel anti-aliasing
      // variation across rendering environments.
      maxDiffPixelRatio: 0.01,
    },
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 900 },
      },
    },
  ],
  outputDir: "test-results/",
  webServer: {
    command: "pnpm run serve",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
  },
});
