import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import nextConfig from "../next.config.mjs";

const mockRepo = vi.hoisted(() => ({
  getDistrictById: vi.fn(),
  resolveMarket: vi.fn(),
  listCrops: vi.fn(),
  listDistricts: vi.fn(),
  listMarketPrices: vi.fn(),
  listDiseaseKnowledge: vi.fn(),
  aggregateRegisteredSupplyByCrop: vi.fn(),
  listAllCultivations: vi.fn(),
}));

vi.mock("@/lib/server/db", () => ({
  connectDB: vi.fn(async () => ({})),
}));

vi.mock("@/lib/server/models", () => ({
  ProductionStat: {
    find: vi.fn(() => ({
      sort: vi.fn(() => ({
        lean: vi.fn(async () => []),
      })),
    })),
  },
  DemandBaseline: {
    find: vi.fn(() => ({
      lean: vi.fn(async () => []),
    })),
  },
}));

vi.mock("@/lib/server/repositories", () => ({
  referenceRepo: {
    getDistrictById: mockRepo.getDistrictById,
    resolveMarket: mockRepo.resolveMarket,
    listCrops: mockRepo.listCrops,
    listDistricts: mockRepo.listDistricts,
    listMarketPrices: mockRepo.listMarketPrices,
  },
  cultivationRepo: {
    aggregateRegisteredSupplyByCrop: mockRepo.aggregateRegisteredSupplyByCrop,
    listAll: mockRepo.listAllCultivations,
  },
  intelligenceRepo: {
    listDiseaseKnowledge: mockRepo.listDiseaseKnowledge,
  },
}));

import { estimateTransportFromDB } from "@/lib/server/services/transportService";
import { generateNationalForecastFromDB } from "@/lib/server/services/demandForecastingService";
import { checkRateLimit } from "@/lib/server/rateLimit";
import { GET as publicOverviewGet } from "@/app/api/public/overview/route";

describe("Phase 11 QA & Security Checks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("configures required CSP, X-Content-Type-Options, Referrer-Policy, and X-Frame-Options security headers", async () => {
    const headerRules = await nextConfig.headers();
    expect(headerRules.length).toBeGreaterThan(0);
    const headersMap = new Map(headerRules[0].headers.map((h) => [h.key, h.value]));
    expect(headersMap.get("Content-Security-Policy")).toContain("default-src 'self'");
    expect(headersMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headersMap.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headersMap.get("X-Frame-Options")).toBe("DENY");
  });

  it("computes deterministic transport cost from Haversine coordinates and road factor", async () => {
    mockRepo.getDistrictById.mockResolvedValue({
      id: "nuwara-eliya",
      name: "Nuwara Eliya",
      coordinates: { lat: 6.9497, lng: 80.7891 },
    });
    mockRepo.resolveMarket.mockResolvedValue({
      code: "dambulla",
      name: "Dambulla Economic Centre",
      coordinates: { coordinates: [80.6517, 7.8731] },
      transportRatePerKmPerMT: 180,
    });

    const res1 = await estimateTransportFromDB({
      origin: "nuwara-eliya",
      destination: "dambulla",
      weightMT: 2,
    });
    const res2 = await estimateTransportFromDB({
      origin: "nuwara-eliya",
      destination: "dambulla",
      weightMT: 2,
    });

    expect(res1).not.toBeNull();
    expect(res1).toEqual(res2);
    expect(res1!.distanceKm).toBeGreaterThan(100);
    expect(res1!.estimatedCostLKR).toBe(Math.round(res1!.distanceKm * 180 * 2));
  });

  it("produces deterministic demand forecasts without random variance and honors rate limits", async () => {
    mockRepo.listCrops.mockResolvedValue([
      {
        id: "carrot",
        name: "Carrot",
        category: "Up-Country Vegetable",
        suitableAgroZones: ["WU1", "WU2"],
        substitutesOnOversupply: ["cabbage", "leeks"],
        baselineDemandMT: 4000,
        baselineSupplyMT: 3900,
        baselineSource: "DOA/DCS",
        baselineAsOf: new Date("2026-01-01"),
      },
    ]);
    mockRepo.listDistricts.mockResolvedValue([
      { id: "nuwara-eliya", name: "Nuwara Eliya", agroZones: ["WU1"] },
    ]);
    mockRepo.aggregateRegisteredSupplyByCrop.mockResolvedValue([
      { cropId: "carrot", totalAcres: 100, totalExpectedKg: 800_000 },
    ]);
    mockRepo.listAllCultivations.mockResolvedValue([]);
    mockRepo.listMarketPrices.mockResolvedValue({
      prices: [{ cropId: "carrot", cropName: "Carrot", wholesale: 260, trend: "Stable" }],
    });
    mockRepo.listDiseaseKnowledge.mockResolvedValue([]);

    const f1 = await generateNationalForecastFromDB();
    const f2 = await generateNationalForecastFromDB();
    expect(f1.cropForecasts[0].totalProjectedSupplyMT).toBe(4700);
    expect(f1.cropForecasts[0]).toEqual(f2.cropForecasts[0]);

    // Public overview route works and enforces rate limit
    const res = await publicOverviewGet(new NextRequest("http://localhost:3000/api/public/overview"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.cropForecasts).toHaveLength(1);

    // Rate limit blocks after threshold
    const bucket = `qa-test-${Date.now()}`;
    expect(checkRateLimit(bucket, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(bucket, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(bucket, 2, 60_000).allowed).toBe(false);
  });
});
