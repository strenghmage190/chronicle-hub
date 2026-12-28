import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:43817";
export default defineConfig({
  testMatch: "mesa.spec.ts",
  workers: 1,
  timeout: 60_000,
  outputDir: "../../test-results",
  snapshotPathTemplate: "{testDir}/referencias/{projectName}/{arg}{ext}",
  webServer: {
    cwd: process.env.VISUAL_APP,
    command: "next dev -H 127.0.0.1 -p 43817",
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: false,
  },
  use: { baseURL, locale: "pt-BR", timezoneId: "America/Sao_Paulo", reducedMotion: "reduce" },
  projects: [
    { name: "1440", use: { viewport: { width: 1440, height: 900 } } },
    { name: "390", use: { viewport: { width: 390, height: 844 } } },
  ],
});
