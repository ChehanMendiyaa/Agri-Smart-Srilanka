import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://127.0.0.1:3100",
    trace: "retain-on-failure",
  },
  webServer: process.env.E2E_SKIP_WEBSERVER
    ? undefined
    : {
        command: "npx next start -p 3100",
        url: "http://127.0.0.1:3100",
        reuseExistingServer: false,
        timeout: 120_000,
        env: {
          NEXT_DIST_DIR: ".next-e2e",
          N8N_WEBHOOK_URL: "",
          N8N_WEBHOOK_SECRET:
            process.env.N8N_WEBHOOK_SECRET && process.env.N8N_WEBHOOK_SECRET.length >= 32
              ? process.env.N8N_WEBHOOK_SECRET
              : "agrismart_e2e_local_webhook_secret_key_32plus_chars",
        },
      },
});
