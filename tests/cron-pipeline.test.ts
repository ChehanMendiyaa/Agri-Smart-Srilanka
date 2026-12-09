import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/server/db", () => ({ connectDB: vi.fn() }));
vi.mock("@/lib/server/models", () => ({ DataSource: {}, IngestRun: {} }));
vi.mock("@/lib/server/services/weatherService", () => ({
  getDistrictWeatherCached: vi.fn(),
}));
vi.mock("@/lib/server/repositories", () => ({ referenceRepo: {} }));

import { POST } from "@/app/api/cron/pipeline/route";

describe("scheduled pipeline authentication", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("rejects requests without the dedicated cron secret", async () => {
    vi.stubEnv("CRON_SECRET", "a_dedicated_test_cron_secret_32_chars");

    const response = await POST(
      new NextRequest("http://localhost:3000/api/cron/pipeline", { method: "POST" })
    );

    expect(response.status).toBe(401);
  });
});
