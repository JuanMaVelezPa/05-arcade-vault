import { defineConfig, devices } from "@playwright/test";

// Run it with `npm run test:e2e`: scripts/e2e.sh sets the environment and builds
const baseURL = "http://localhost:3100";

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a flaky test must be fixed, not hidden
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npx next start -p 3100",
    url: `${baseURL}/login`,
    // Never test a server that was already running with other settings
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
