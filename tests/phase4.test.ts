import { describe, it, expect, vi, beforeEach } from "vitest";
import { mapWmoCode, WMO_WEATHER_CODE_MAP } from "@/lib/server/services/weatherService";
import { cultivationInputSchema } from "@/lib/shared/schemas";

const mockDistrict = {
  id: "nuwara-eliya",
  name: "Nuwara Eliya",
  sinhalaName: "නුවරඑළිය",
  tamilName: "நுவரெலியா",
  climateZone: "Wet Zone" as const,
  agroZones: ["WU1", "WU2"],
  primarySoilTypes: ["Red Yellow Podzolic (RYP)"],
  elevationMeters: 1868,
  avgTempCelsius: 16,
  coordinates: { lat: 6.9497, lng: 80.7891 },
};

const mockMarket = {
  id: "dambulla",
  code: "DAMBULLA",
  name: "Dambulla Dedicated Economic Centre",
  coordinates: { type: "Point" as const, coordinates: [80.6517, 7.8731] as [number, number] },
  transportRatePerKmPerMT: 180,
};

const mockCrops = [
  {
    id: "carrot-nuwaraeliya",
    name: "Carrot (New Kuroda)",
    sinhalaName: "කැරට්",
    tamilName: "கரட்",
    category: "Up-Country Vegetable",
    suitableAgroZones: ["WU1", "WU2"],
    climateZones: ["Wet Zone"],
    suitableSoilTypes: ["Red Yellow Podzolic (RYP)"],
    soilPhRange: { min: 5.8, max: 6.8 },
    elevationRangeM: { min: 900, max: 2200 },
    optimumTempC: { min: 14, max: 22 },
    waterRequirement: "Medium" as const,
    suitableSeasons: ["Both", "Maha", "Yala"],
    durationDays: { min: 90, max: 105 },
    avgYieldPerAcreKg: 8500,
    substitutesOnOversupply: ["potato"],
    departmentOfAgriGuide: "DOA guide",
    baselineDemandMT: 16000,
    baselineSupplyMT: 21500,
    baselineSource: "demo",
    baselineAsOf: new Date("2026-11-01"),
    source: "demo",
  },
  {
    id: "potato",
    name: "Potato (Granola)",
    sinhalaName: "අර්තාපල්",
    tamilName: "உருளைக்கிழங்கு",
    category: "Up-Country Vegetable",
    suitableAgroZones: ["WU1", "WU2"],
    climateZones: ["Wet Zone"],
    suitableSoilTypes: ["Red Yellow Podzolic (RYP)"],
    soilPhRange: { min: 5.2, max: 6.5 },
    elevationRangeM: { min: 1000, max: 2200 },
    optimumTempC: { min: 15, max: 20 },
    waterRequirement: "Medium" as const,
    suitableSeasons: ["Maha", "Yala"],
    durationDays: { min: 85, max: 100 },
    avgYieldPerAcreKg: 9000,
    substitutesOnOversupply: [],
    departmentOfAgriGuide: "DOA guide",
    baselineDemandMT: 22000,
    baselineSupplyMT: 19000,
    baselineSource: "demo",
    baselineAsOf: new Date("2026-11-01"),
    source: "demo",
  },
];

vi.mock("@/lib/server/repositories", () => ({
  referenceRepo: {
    getDistrictById: vi.fn(async () => mockDistrict),
    listCrops: vi.fn(async () => mockCrops),
    resolveMarket: vi.fn(async () => mockMarket),
    listMarketPrices: vi.fn(async () => ({
      markets: [mockMarket],
      prices: [
        { marketId: "dambulla", cropId: "carrot-nuwaraeliya", farmgate: 140 },
        { marketId: "dambulla", cropId: "potato", farmgate: 280 },
      ],
    })),
    getWeatherCache: vi.fn(async () => null),
    upsertWeatherCache: vi.fn(async () => ({})),
  },
  cultivationRepo: {
    aggregateRegisteredSupplyByCrop: vi.fn(async () => []),
  },
}));

import { evaluateCropsForFarmFromDB } from "@/lib/server/services/cropSuitabilityService";
import { estimateTransportFromDB } from "@/lib/server/services/transportService";

describe("Phase 4 weather WMO codes, suitability engine, transport, and cultivation validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps the expanded WMO weather code set cleanly", () => {
    expect(Object.keys(WMO_WEATHER_CODE_MAP).length).toBeGreaterThanOrEqual(25);
    expect(mapWmoCode(45).condition).toBe("Fog");
    expect(mapWmoCode(82).condition).toBe("Violent Rain Showers");
    expect(mapWmoCode(99).condition).toContain("Thunderstorm");
  });

  it("rejects cultivation where plantedDate is after expectedHarvestDate", () => {
    const res = cultivationInputSchema.safeParse({
      farmId: "farm1",
      cropId: "potato",
      acres: 2,
      plantedDate: "2026-12-10",
      expectedHarvestDate: "2026-11-01",
    });
    expect(res.success).toBe(false);
  });

  it("evaluates DB crops, detects oversupply risk, and surfaces alternatives", async () => {
    const results = await evaluateCropsForFarmFromDB({
      districtId: "nuwara-eliya",
      landSizeAcres: 2,
      currentSeason: "Maha",
      waterSource: "Drip / Sprinkler",
      landType: "Upland / Highlands",
    });

    const carrot = results.find((r) => r.crop.id === "carrot-nuwaraeliya");
    const potato = results.find((r) => r.crop.id === "potato");
    expect(carrot?.oversupplyRisk).toBe(true);
    expect(carrot?.alternativeCrops.some((a) => a.cropId === "potato")).toBe(true);
    expect(potato?.suitabilityScore).toBeGreaterThan(75);
  });

  it("estimates transport cost from DB coordinates", async () => {
    const est = await estimateTransportFromDB({
      origin: "Nuwara Eliya",
      destination: "DAMBULLA",
      weightMT: 2,
    });
    expect(est).not.toBeNull();
    expect(est!.distanceKm).toBeGreaterThan(50);
    expect(est!.estimatedCostLKR).toBeGreaterThan(2500);
  });
});
