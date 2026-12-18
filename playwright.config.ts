import { defineConfig, devices } from "@playwright/test";

const BASE_URL = "https://opensource-demo.orangehrmlive.com";

export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  expect: { timeout: 5000 },
  retries: 1,
  fullyParallel: false,
  reporter: [
    ["html", {}],
    ["list", {}],
    ["reporting-labs", { open: 'always' }],
  ],
  use: {
    baseURL: BASE_URL,
    headless: !!process.env.CI,
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
