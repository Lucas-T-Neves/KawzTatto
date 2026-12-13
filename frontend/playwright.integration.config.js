import { defineConfig } from "@playwright/test"
import { randomBytes } from "node:crypto"
import { existsSync, readdirSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import browser from "./playwright.config.js"

const windows = process.platform === "win32"
const jdks = join(homedir(), ".jdks")
const jdk =
  existsSync(jdks) &&
  readdirSync(jdks)
    .filter(
      (name) =>
        /-21[.]/.test(name) &&
        existsSync(join(jdks, name, "bin", windows ? "java.exe" : "java")),
    )
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .at(-1)
const javaHome = process.env.JAVA_HOME || (jdk && join(jdks, jdk))
const api = "http://127.0.0.1:18081"
const baseURL = "http://127.0.0.1:18446"
const settings = {
  logging: { level: { root: "ERROR" } },
  server: { address: "127.0.0.1", port: 18081 },
  spring: {
    profiles: { active: "integration" },
    config: { location: "optional:classpath:/integration-only/" },
    datasource: {
      url: "jdbc:h2:mem:kawzIntegration;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
      username: "sa",
      password: "",
      "driver-class-name": "org.h2.Driver",
    },
    jpa: { hibernate: { "ddl-auto": "create" } },
    sql: { init: { mode: "never" } },
  },
  kawz: {
    cors: { origens: baseURL },
    jwt: { segredo: randomBytes(48).toString("hex"), "validade-minutos": 30 },
    integracoes: {
      nylas: {
        "api-key": "",
        "grant-id": "",
        "base-url": "http://127.0.0.1:1",
      },
      cloudinary: { "cloud-name": "", "api-key": "", "api-secret": "" },
      apitemplate: {
        "api-key": "",
        "template-id": "",
        "base-url": "http://127.0.0.1:1",
      },
    },
  },
}

export default defineConfig({
  testDir: "./tests/integration",
  workers: 1,
  timeout: 120000,
  expect: { timeout: 10000 },
  use: { ...browser.use, baseURL, trace: "off", actionTimeout: 20000 },
  webServer: [
    {
      cwd: "../backend",
      command: (windows ? "mvnw.cmd" : "./mvnw") + " -q spring-boot:run",
      env: {
        ...(javaHome ? { JAVA_HOME: javaHome } : {}),
        SPRING_APPLICATION_JSON: JSON.stringify(settings),
      },
      url: api + "/api/v1/clientes",
      timeout: 180000,
      stdout: "pipe",
      reuseExistingServer: false,
    },
    {
      command:
        "node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 18446 --strictPort",
      env: { API_PROXY_TARGET: api },
      url: baseURL,
      reuseExistingServer: false,
    },
  ],
})
