import { defineConfig, devices } from "@playwright/test";

// Browser tests run against the production build (vite preview).
// Locally, set PW_CHANNEL=msedge (or chrome) to use an installed browser instead of
// downloading Playwright's Chromium.
export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://127.0.0.1:4173/staircase-calculator/",
    viewport: { width: 1440, height: 900 },
    locale: "en-GB",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        channel: process.env.PW_CHANNEL || undefined,
        launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
      },
    },
  ],
  webServer: {
    command: "npm run build && npx vite preview --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173/staircase-calculator/",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
