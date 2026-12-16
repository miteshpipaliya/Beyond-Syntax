import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 45000,
  workers: 1,
  use: {
    actionTimeout: 12000,
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    colorScheme: "dark",
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  expect: { timeout: 8000 },
});
