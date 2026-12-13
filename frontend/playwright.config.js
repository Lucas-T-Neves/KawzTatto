import { defineConfig } from "@playwright/test"
import { existsSync } from "node:fs"

const baseURL = "http://127.0.0.1:18445"
const edge = existsSync(
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
)

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    channel: edge ? "msedge" : undefined,
    serviceWorkers: "block",
    trace: "retain-on-failure",
    actionTimeout: 10000,
    timezoneId: "America/Sao_Paulo",
    locale: "pt-BR",
  },
  webServer: {
    command:
      "node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 18445 --strictPort",
    url: baseURL,
    env: { API_PROXY_TARGET: "http://127.0.0.1:1" },
  },
})
