import { afterEach, describe, expect, it, vi } from "vitest";
import { validateProductionEnv } from "@/lib/server/env";

describe("production environment validation", () => {
  afterEach(() => vi.unstubAllEnvs());

  function configureProduction() {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PHASE", "phase-production-server");
    vi.stubEnv("MONGODB_URI", "mongodb://localhost:27017/agrismart");
    vi.stubEnv("JWT_SECRET", "a_unique_test_session_secret_with_more_than_32_chars");
  }

  it("allows production startup with required database and session settings", () => {
    configureProduction();
    expect(() => validateProductionEnv()).not.toThrow();
  });
});
