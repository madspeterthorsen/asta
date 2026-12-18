import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90000,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://localhost:8081",
    browserName: "chromium",
    launchOptions: { channel: "chrome" },
    viewport: { width: 390, height: 844 },
    screenshot: "only-on-failure",
  },
  reporter: "list",
});
