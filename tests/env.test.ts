import { afterEach, describe, expect, it, vi } from "vitest";
import { validateProductionEnv } from "@/lib/server/env";

describe("production environment validation", () => {
  afterEach(() => vi.unstubAllEnvs());

  function configureProduction() {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PHASE", "phase-production-server");
    vi.stubEnv("MONGODB_URI", "mongodb://localhost:27017/agrismart");
    vi.stubEnv("JWT_SECRET", "a_unique_test_session_secret_with_more_than_32_chars");
    vi.stubEnv("N8N_WEBHOOK_URL", "");
    vi.stubEnv("N8N_WEBHOOK_SECRET", "");
  }

  it("allows production startup when optional n8n delivery is not configured", () => {
    configureProduction();
    expect(() => validateProductionEnv()).not.toThrow();
  });

  it("requires a secret when an n8n URL is configured", () => {
    configureProduction();
    vi.stubEnv("N8N_WEBHOOK_URL", "https://automation.example.org/webhook/agri");
    expect(() => validateProductionEnv()).toThrow(/N8N_WEBHOOK_SECRET is required/);
  });

  it("rejects non-HTTPS n8n URLs in production", () => {
    configureProduction();
    vi.stubEnv("N8N_WEBHOOK_URL", "http://automation.internal/webhook/agri");
    vi.stubEnv("N8N_WEBHOOK_SECRET", "a_unique_test_n8n_secret_with_more_than_32_chars");
    expect(() => validateProductionEnv()).toThrow(/must use HTTPS/);
  });

  it("accepts a configured HTTPS n8n endpoint with a strong secret", () => {
    configureProduction();
    vi.stubEnv("N8N_WEBHOOK_URL", "https://automation.example.org/webhook/agri");
    vi.stubEnv("N8N_WEBHOOK_SECRET", "a_unique_test_n8n_secret_with_more_than_32_chars");
    expect(() => validateProductionEnv()).not.toThrow();
  });
});
