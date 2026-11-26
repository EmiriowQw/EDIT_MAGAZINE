import { defineConfig } from "@playwright/test";
import { randomBytes, scryptSync } from "node:crypto";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { testOwner } from "./tests/e2e/admin-account";

const baseURL = "http://127.0.0.1:3100";
const salt = randomBytes(16);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    channel: "chrome",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "pnpm start --port 3100",
    url: baseURL,
    reuseExistingServer: false,
    env: {
      ADMIN_EMAIL: testOwner.email,
      ADMIN_PASSWORD_HASH: `${salt.toString("hex")}:${scryptSync(testOwner.password, salt, 64).toString("hex")}`,
      ADMIN_ALLOW_HTTP: "1",
      ADMIN_DATA_DIR: join(tmpdir(), `edit-e2e-${salt.toString("hex")}`),
    },
    timeout: 120_000,
  },
});
