import { defineConfig, devices } from "@playwright/test";

/**
 * MarketHub E2E config.
 * No `webServer` block: the stack is started via
 *   docker compose -f infra/docker-compose.yml up --build
 * Tests run against the already-running frontend on :3000.
 * Specs are added in T7 (e2e/tests/).
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});