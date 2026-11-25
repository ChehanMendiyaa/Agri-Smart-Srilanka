import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockAuth = vi.hoisted(() => ({
  requireApiRole: vi.fn(),
}));

const mockPipelineRepo = vi.hoisted(() => ({
  getPriceForecastBundle: vi.fn(),
  listDiseaseRisk: vi.fn(),
  getAdminPipelineSummary: vi.fn(),
  reviewQuarantineRow: vi.fn(),
  importManualSourceRows: vi.fn(),
}));

const mockRefRepo = vi.hoisted(() => ({
  listDistricts: vi.fn(),
  logAudit: vi.fn(),
}));

vi.mock("@/lib/server/auth", () => ({
  requireApiRole: mockAuth.requireApiRole,
}));

vi.mock("@/lib/server/db", () => ({
  connectDB: vi.fn(async () => ({})),
}));

vi.mock("@/lib/server/repositories", () => ({
  pipelineRepo: mockPipelineRepo,
  referenceRepo: mockRefRepo,
}));

vi.mock("@/lib/server/services/weatherService", () => ({
  getDistrictWeatherCached: vi.fn(async () => ({})),
}));

vi.mock("@/lib/server/models", () => ({
  DataSource: { updateOne: vi.fn(async () => ({})) },
  IngestRun: {
    create: vi.fn(async () => ({
      _id: "run-1",
      save: vi.fn(async () => ({})),
    })),
  },
}));

import { computeFreshness } from "@/lib/server/repositories/pipelineRepo";
import { GET as forecastPricesGet } from "@/app/api/forecast/prices/route";
import { GET as diseaseRiskGet } from "@/app/api/disease-risk/route";
import { POST as cronPipelinePost } from "@/app/api/cron/pipeline/route";
import { PATCH as adminPipelinePatch } from "@/app/api/admin/pipeline/route";

describe("Phase 12 Real Data, Forecasting & Disease Risk APIs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("computes green, amber, and red source freshness levels accurately", () => {
    const recent = new Date(Date.now() - 12 * 60 * 60 * 1000);
    const old = new Date(Date.now() - 25 * 24 * 60 * 60 * 1000);

    expect(computeFreshness(recent, 7, "auto", "success").freshness).toBe("green");
    expect(computeFreshness(null, 3, "manual_import", "registered").freshness).toBe("amber");
    expect(computeFreshness(old, 7, "auto", "success").freshness).toBe("red");
    expect(computeFreshness(recent, 7, "auto", "failed").freshness).toBe("red");
  });

  it("serves real-data price forecast bundles for authenticated users", async () => {
    mockAuth.requireApiRole.mockResolvedValue({ user: { id: "u1", role: "farmer", email: "f@test.lk" } });
    mockPipelineRepo.getPriceForecastBundle.mockResolvedValue({
      cropId: "paddy-bg352",
      marketId: "pettah",
      status: "ok",
      method: "ets",
      nObservations: 72,
      modelSmape: 6.4,
      baselineSmape: 9.1,
      beatsBaseline: true,
      forecasts: [{ horizonStep: 1, targetDate: "2026-12", pointForecastLKR: 215 }],
    });

    const req = new NextRequest("http://localhost:3000/api/forecast/prices?cropId=paddy-bg352&marketId=pettah");
    const res = await forecastPricesGet(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.beatsBaseline).toBe(true);
    expect(body.data.method).toBe("ets");
  });

  it("returns verified disease risk rules and ignores admin opt-in flag for non-admins", async () => {
    mockAuth.requireApiRole.mockResolvedValue({ user: { id: "u2", role: "farmer", email: "f@test.lk" } });
    mockPipelineRepo.listDiseaseRisk.mockResolvedValue({
      items: [
        {
          districtId: "nuwara-eliya",
          cropId: "potato",
          diseaseName: "Potato Late Blight",
          riskScore: 75,
          riskLevel: "High",
          verified: true,
          validationStatus: "rule-based, not statistically validated",
        },
      ],
      rules: [],
    });

    const req = new NextRequest("http://localhost:3000/api/disease-risk?includeOptIn=true");
    const res = await diseaseRiskGet(req);
    expect(res.status).toBe(200);
    expect(mockPipelineRepo.listDiseaseRisk).toHaveBeenCalledWith({
      districtId: undefined,
      cropId: undefined,
      includeUnverifiedOptIn: false,
    });
  });

  it("rejects cron pipeline triggers without a valid secret and accepts valid secret", async () => {
    process.env.CRON_SECRET = "test_cron_secret_at_least_32_characters_long_1234";
    mockRefRepo.listDistricts.mockResolvedValue([{ id: "colombo" }]);

    const badReq = new NextRequest("http://localhost:3000/api/cron/pipeline", { method: "POST" });
    const badRes = await cronPipelinePost(badReq);
    expect(badRes.status).toBe(401);

    const goodReq = new NextRequest("http://localhost:3000/api/cron/pipeline", {
      method: "POST",
      headers: { "x-cron-secret": process.env.CRON_SECRET },
    });
    const goodRes = await cronPipelinePost(goodReq);
    expect(goodRes.status).toBe(200);
    const body = await goodRes.json();
    expect(body.success).toBe(true);
    expect(body.data.refreshedDistricts).toBe(1);
  });

  it("requires admin role and valid payload for quarantine review", async () => {
    mockAuth.requireApiRole.mockResolvedValue({ user: { id: "a1", role: "admin", email: "admin@test.lk" } });
    mockPipelineRepo.reviewQuarantineRow.mockResolvedValue({ _id: "q1", reviewStatus: "approved" });

    const invalidReq = new NextRequest("http://localhost:3000/api/admin/pipeline", {
      method: "PATCH",
      body: JSON.stringify({ id: "", decision: "invalid" }),
    });
    const invalidRes = await adminPipelinePatch(invalidReq);
    expect(invalidRes.status).toBe(400);

    const validReq = new NextRequest("http://localhost:3000/api/admin/pipeline", {
      method: "PATCH",
      body: JSON.stringify({ id: "65f123456789abcdef012345", decision: "approved" }),
    });
    const validRes = await adminPipelinePatch(validReq);
    expect(validRes.status).toBe(200);
    expect(mockRefRepo.logAudit).toHaveBeenCalled();
  });
});
