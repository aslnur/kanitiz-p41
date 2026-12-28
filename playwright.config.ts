import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "testler", testMatch: "kabul.spec.ts", workers: 1, reporter: "list",
  use: { baseURL: process.env.ADRES ?? "http://localhost:3000", viewport: { width: 1280, height: 860 }, locale: "tr-TR", timezoneId: "Europe/Istanbul",
    launchOptions: process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {} },
  webServer: process.env.ADRES ? undefined : { command: "npm run start", url: "http://localhost:3000", reuseExistingServer: false },
});
