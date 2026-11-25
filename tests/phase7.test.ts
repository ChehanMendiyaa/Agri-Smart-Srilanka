import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { Types } from "mongoose";

const notifications: Array<Record<string, unknown>> = [];
const directives: Array<Record<string, unknown>> = [];

const mockCrops = [
  {
    id: "carrot-nuwaraeliya",
    name: "Carrot (New Kuroda)",
    category: "Up-Country Vegetable",
    suitableAgroZones: ["WU1"],
    substitutesOnOversupply: ["potato"],
    baselineDemandMT: 16000,
    baselineSupplyMT: 16500,
    baselineSource: "demo",
    baselineAsOf: new Date("2026-11-01"),
    source: "demo",
  },
];

let registeredAgg = [{ cropId: "carrot-nuwaraeliya", totalExpectedKg: 0, totalContractedKg: 0, totalAcres: 0 }];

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

vi.mock("@/lib/server/auth", () => ({
  requireApiRole: vi.fn(async () => ({
    user: {
      id: "65f000000000000000000009",
      email: "officer@agrismart.lk",
      role: "government" as const,
      name: "Officer",
      phone: "0112223344",
      language: "en" as const,
      active: true,
    },
  })),
}));

vi.mock("@/lib/server/repositories", () => ({
  referenceRepo: {
    listCrops: vi.fn(async () => mockCrops),
    listDistricts: vi.fn(async () => [
      { id: "nuwara-eliya", name: "Nuwara Eliya", agroZones: ["WU1"] },
    ]),
    listMarketPrices: vi.fn(async () => ({
      markets: [],
      prices: [{ cropId: "carrot-nuwaraeliya", wholesale: 180, trend: "Down" }],
    })),
  },
  cultivationRepo: {
    aggregateRegisteredSupplyByCrop: vi.fn(async () => registeredAgg),
    listAll: vi.fn(async () => []),
  },
  intelligenceRepo: {
    listDiseaseReports: vi.fn(async () => [
      { _id: new Types.ObjectId(), districtId: "anuradhapura", cropId: "paddy-bg352", diseaseName: "Rice Blast", pathogenType: "Fungal", confidence: 82, source: "ai", createdAt: new Date() },
      { _id: new Types.ObjectId(), districtId: "anuradhapura", cropId: "paddy-bg352", diseaseName: "Rice Blast", pathogenType: "Fungal", confidence: 85, source: "ai", createdAt: new Date() },
      { _id: new Types.ObjectId(), districtId: "anuradhapura", cropId: "paddy-bg352", diseaseName: "Rice Blast", pathogenType: "Fungal", confidence: 78, source: "kb", createdAt: new Date() },
    ]),
    createDirective: vi.fn(async (d: Record<string, unknown>) => {
      const created = { _id: new Types.ObjectId(), createdAt: new Date(), ...d };
      directives.push(created);
      return created;
    }),
    listDirectives: vi.fn(async () => directives),
    createNotification: vi.fn(async (n: Record<string, unknown>) => {
      notifications.push(n);
      return n;
    }),
  },
  userRepo: {
    list: vi.fn(async () => [
      { _id: new Types.ObjectId(), role: "farmer", district: "Anuradhapura", active: true },
    ]),
  },
}));

vi.mock("@/lib/server/repositories/webhookDeliveryRepo", () => ({
  webhookDeliveryRepo: {
    enqueue: vi.fn(async () => ({ status: "not_configured", eventId: "test-event" })),
    claimDue: vi.fn(async () => null),
    claimEvent: vi.fn(async () => null),
    markNotConfigured: vi.fn(async () => undefined),
    markEventNotConfigured: vi.fn(async () => undefined),
    markDelivered: vi.fn(async () => undefined),
    markFailed: vi.fn(async () => undefined),
  },
}));

import { generateNationalForecastFromDB } from "@/lib/server/services/demandForecastingService";
import { GET as reportsGet } from "@/app/api/disease-reports/route";
import { POST as directivePost } from "@/app/api/directives/route";

describe("Phase 7 deterministic forecasting, surveillance clusters, and directive fan-out", () => {
  beforeEach(() => {
    notifications.length = 0;
    directives.length = 0;
    registeredAgg = [{ cropId: "carrot-nuwaraeliya", totalExpectedKg: 0, totalContractedKg: 0, totalAcres: 0 }];
  });

  it("separates baselineSupplyMT and registeredSupplyMT and moves status when cultivations increase", async () => {
    const before = await generateNationalForecastFromDB();
    expect(before.cropForecasts[0].baselineSupplyMT).toBe(16500);
    expect(before.cropForecasts[0].registeredSupplyMT).toBe(0);
    expect(before.cropForecasts[0].status).toBe("Balanced");

    // Add 1,500 MT (1,500,000 kg) of registered farmer supply -> pushes carrot into Oversupply Risk
    registeredAgg = [{ cropId: "carrot-nuwaraeliya", totalExpectedKg: 1_500_000, totalContractedKg: 0, totalAcres: 180 }];
    const after = await generateNationalForecastFromDB();
    expect(after.cropForecasts[0].baselineSupplyMT).toBe(16500);
    expect(after.cropForecasts[0].registeredSupplyMT).toBe(1500);
    expect(after.cropForecasts[0].totalProjectedSupplyMT).toBe(18000);
    expect(after.cropForecasts[0].status).toBe("Oversupply Risk");
  });

  it("detects disease surveillance clusters when reports >= threshold and fans out directives", async () => {
    const res = await reportsGet(
      new NextRequest("http://localhost:3000/api/disease-reports?days=14&threshold=3")
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.totalReports).toBe(3);
    expect(json.data.clusters[0].isCluster).toBe(true);
    expect(json.data.clusters[0].severity).toBe("Alert");

    const dirRes = await directivePost(
      new NextRequest("http://localhost:3000/api/directives", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Rice Blast Advisory",
          body: "Inspect paddy leaves and consult your Agrarian Service Centre.",
          targetDistricts: ["Anuradhapura"],
          targetRoles: ["farmer"],
          validUntil: "2026-12-31",
        }),
      })
    );
    expect(dirRes.status).toBe(201);
    expect(directives.length).toBe(1);
    expect(notifications.length).toBe(1);
  });
});
