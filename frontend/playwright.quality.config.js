import { defineConfig } from "@playwright/test"
import config from "./playwright.config.js"

export default defineConfig({
  ...config,
  testDir: "./tests/quality",
  timeout: 180000,
  outputDir: "test-results/quality",
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report/quality" }],
  ],
  use: {
    ...config.use,
    fixedTime: "2026-06-15T15:00:00Z",
    reducedMotion: "reduce",
    trace: "off",
  },
  expect: {
    timeout: 10000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      threshold: 0.05,
      maxDiffPixels: 0,
    },
  },
})
