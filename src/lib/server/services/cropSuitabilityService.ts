import "server-only";
import { cultivationRepo, referenceRepo } from "@/lib/server/repositories";
import type {
  CropDTO,
  FactorScore,
  RecommendationResult,
  SuitabilityStatus,
} from "@/lib/shared/cropTypes";

export interface FarmEvaluationInput {
  districtId: string;
  dsDivision?: string;
  agroZone?: string;
  elevationM?: number;
  soilType?: string;
  soilPh?: number;
  waterSource?: string;
  landSizeAcres: number;
  currentSeason: "Maha" | "Yala";
  landType?: string;
}

function toCropDTO(doc: {
  id: string;
  name: string;
  sinhalaName: string;
  tamilName: string;
  category: string;
  suitableAgroZones: string[];
  climateZones: string[];
  suitableSoilTypes: string[];
  soilPhRange: { min: number; max: number };
  elevationRangeM: { min: number; max: number };
  optimumTempC: { min: number; max: number };
  waterRequirement: "Low" | "Medium" | "High" | "Flooded";
  suitableSeasons: string[];
  durationDays: { min: number; max: number };
  avgYieldPerAcreKg: number;
  substitutesOnOversupply: string[];
  departmentOfAgriGuide: string;
  baselineDemandMT: number;
  baselineSupplyMT: number;
  baselineSource: string;
  baselineAsOf: Date;
  source: string;
}): CropDTO {
  return {
    id: doc.id,
    name: doc.name,
    sinhalaName: doc.sinhalaName,
    tamilName: doc.tamilName,
    category: doc.category,
    suitableAgroZones: doc.suitableAgroZones,
    climateZones: doc.climateZones,
    suitableSoilTypes: doc.suitableSoilTypes,
    soilPhRange: { min: doc.soilPhRange.min, max: doc.soilPhRange.max },
    elevationRangeM: { min: doc.elevationRangeM.min, max: doc.elevationRangeM.max },
    optimumTempC: { min: doc.optimumTempC.min, max: doc.optimumTempC.max },
    waterRequirement: doc.waterRequirement,
    suitableSeasons: doc.suitableSeasons,
    durationDays: { min: doc.durationDays.min, max: doc.durationDays.max },
    avgYieldPerAcreKg: doc.avgYieldPerAcreKg,
    substitutesOnOversupply: doc.substitutesOnOversupply,
    departmentOfAgriGuide: doc.departmentOfAgriGuide,
    baselineDemandMT: doc.baselineDemandMT,
    baselineSupplyMT: doc.baselineSupplyMT,
    baselineSource: doc.baselineSource,
    baselineAsOf: new Date(doc.baselineAsOf).toISOString(),
    source: doc.source,
  };
}

function factorStatus(score: number): FactorScore["status"] {
  if (score >= 85) return "Optimal";
  if (score >= 65) return "Acceptable";
  if (score >= 40) return "Suboptimal";
  return "Restricted";
}

export async function evaluateCropsForFarmFromDB(
  input: FarmEvaluationInput
): Promise<RecommendationResult[]> {
  const [district, crops, supplyAggs, latestPrices] = await Promise.all([
    referenceRepo.getDistrictById(input.districtId),
    referenceRepo.listCrops(false),
    cultivationRepo.aggregateRegisteredSupplyByCrop(),
    referenceRepo.listMarketPrices({ latestOnly: true }),
  ]);

  if (!district) {
    throw new Error("Unknown Sri Lankan district.");
  }

  const supplyMap = new Map(supplyAggs.map((s) => [s.cropId, s.totalExpectedKg / 1000]));
  const priceByCrop = new Map<string, number>();
  for (const p of latestPrices.prices) {
    if (!priceByCrop.has(p.cropId)) {
      priceByCrop.set(p.cropId, p.farmgate);
    }
  }

  const effectiveAgroZone = (input.agroZone || district.agroZones[0] || "").trim();
  const effectiveElevation =
    typeof input.elevationM === "number" ? input.elevationM : district.elevationMeters;
  const effectiveSoil = (input.soilType || district.primarySoilTypes[0] || "").trim();
  const effectivePh = typeof input.soilPh === "number" ? input.soilPh : 6.2;

  const cropDtos = crops.map(toCropDTO);

  const rawResults: RecommendationResult[] = cropDtos.map((crop) => {
    const factors: FactorScore[] = [];

    // 1. Agro-ecological & climate zone (25%)
    const exactZone = crop.suitableAgroZones.some(
      (az) =>
        az.toLowerCase() === effectiveAgroZone.toLowerCase() ||
        district.agroZones.some((daz) => daz.toLowerCase() === az.toLowerCase())
    );
    const sameClimate = crop.climateZones.includes(district.climateZone);
    const agroScore = exactZone ? 95 : sameClimate ? 72 : 35;
    factors.push({
      name: "Agro-Ecological Zone",
      score: agroScore,
      weight: 0.25,
      weightedScore: Math.round(agroScore * 0.25 * 10) / 10,
      status: factorStatus(agroScore),
      comment: exactZone
        ? `Matches ${district.name} zone (${effectiveAgroZone || district.agroZones.join(", ")}).`
        : sameClimate
          ? `Compatible with ${district.climateZone} climate, though sub-zone varies.`
          : `${district.climateZone} is outside primary recommended agro-zones.`,
    });

    // 2. Soil & pH compatibility (20%)
    const soilMatch =
      !effectiveSoil ||
      crop.suitableSoilTypes.some((s) => s.toLowerCase().includes(effectiveSoil.toLowerCase().split(" ")[0]));
    const inPh = effectivePh >= crop.soilPhRange.min && effectivePh <= crop.soilPhRange.max;
    const phDiff = inPh
      ? 0
      : Math.min(Math.abs(effectivePh - crop.soilPhRange.min), Math.abs(effectivePh - crop.soilPhRange.max));
    const soilScore = Math.max(25, (soilMatch ? 85 : 60) + (inPh ? 15 : phDiff <= 0.6 ? 0 : -25));
    factors.push({
      name: "Soil & pH Compatibility",
      score: soilScore,
      weight: 0.2,
      weightedScore: Math.round(soilScore * 0.2 * 10) / 10,
      status: factorStatus(soilScore),
      comment: `Target pH ${crop.soilPhRange.min}–${crop.soilPhRange.max}; farm pH ${effectivePh}.`,
    });

    // 3. Elevation & Temperature (15%)
    const inElev =
      effectiveElevation >= crop.elevationRangeM.min &&
      effectiveElevation <= crop.elevationRangeM.max;
    const inTemp =
      district.avgTempCelsius >= crop.optimumTempC.min - 2 &&
      district.avgTempCelsius <= crop.optimumTempC.max + 2;
    const climateScore = inElev && inTemp ? 92 : inElev || inTemp ? 68 : 35;
    factors.push({
      name: "Elevation & Climate",
      score: climateScore,
      weight: 0.15,
      weightedScore: Math.round(climateScore * 0.15 * 10) / 10,
      status: factorStatus(climateScore),
      comment: `Crop elevation ${crop.elevationRangeM.min}–${crop.elevationRangeM.max}m (farm ${effectiveElevation}m), avg temp ${district.avgTempCelsius}°C.`,
    });

    // 4. Water & Terrain (15%)
    const hasReliableWater =
      input.waterSource &&
      ["Irrigated (Major Tank)", "Drip / Sprinkler", "Irrigated (Minor Tank / Well)", "Tube Well"].includes(
        input.waterSource
      );
    const isLowlandPaddy = crop.category === "Paddy" && input.landType === "Lowland (Paddy Field)";
    let waterScore = 78;
    if (crop.waterRequirement === "Flooded") {
      waterScore = isLowlandPaddy && hasReliableWater ? 95 : hasReliableWater ? 75 : 42;
    } else if (crop.waterRequirement === "High") {
      waterScore = hasReliableWater ? 90 : 52;
    } else if (crop.waterRequirement === "Low") {
      waterScore = 92;
    } else {
      waterScore = hasReliableWater ? 90 : 72;
    }
    factors.push({
      name: "Water & Terrain",
      score: waterScore,
      weight: 0.15,
      weightedScore: Math.round(waterScore * 0.15 * 10) / 10,
      status: factorStatus(waterScore),
      comment: `Requires ${crop.waterRequirement} water; farm uses ${input.waterSource || "unspecified source"}.`,
    });

    // 5. Season & Duration (10%)
    const seasonMatch =
      crop.suitableSeasons.includes("Both") || crop.suitableSeasons.includes(input.currentSeason);
    const seasonScore = seasonMatch ? 92 : 45;
    factors.push({
      name: "Season & Cycle",
      score: seasonScore,
      weight: 0.1,
      weightedScore: Math.round(seasonScore * 0.1 * 10) / 10,
      status: factorStatus(seasonScore),
      comment: `${input.currentSeason} season · ${crop.durationDays.min}–${crop.durationDays.max} days cycle.`,
    });

    // 6. National Demand & Economics (15%)
    const registeredSupplyMT = supplyMap.get(crop.id) ?? 0;
    const totalProjectedSupplyMT = crop.baselineSupplyMT + registeredSupplyMT;
    const demandMT = crop.baselineDemandMT;
    const gapPct = demandMT > 0 ? ((demandMT - totalProjectedSupplyMT) / demandMT) * 100 : 0;

    let demandStatus: RecommendationResult["nationalDemandStatus"] = "Balanced";
    let oversupplyRisk = false;
    let demandScore = 78;
    if (gapPct < -20) {
      demandStatus = "Severe Glut";
      oversupplyRisk = true;
      demandScore = 30;
    } else if (gapPct < -8) {
      demandStatus = "Oversupply Risk";
      oversupplyRisk = true;
      demandScore = 48;
    } else if (gapPct > 8) {
      demandStatus = "Shortage";
      demandScore = 96;
    }

    factors.push({
      name: "National Demand & Economics",
      score: demandScore,
      weight: 0.15,
      weightedScore: Math.round(demandScore * 0.15 * 10) / 10,
      status: factorStatus(demandScore),
      comment: `${demandStatus}: baseline ${crop.baselineSupplyMT.toLocaleString()} MT + ${Math.round(
        registeredSupplyMT
      ).toLocaleString()} MT registered vs ${demandMT.toLocaleString()} MT demand (${crop.baselineSource}).`,
    });

    const totalScore = Math.round(factors.reduce((sum, f) => sum + f.weightedScore, 0));

    let suitabilityStatus: SuitabilityStatus = "Not Recommended";
    if (totalScore >= 82 && !oversupplyRisk) suitabilityStatus = "Highly Suitable";
    else if (totalScore >= 68) suitabilityStatus = "Suitable";
    else if (totalScore >= 52) suitabilityStatus = "Conditionally Suitable";

    const farmgatePrice = priceByCrop.get(crop.id) ?? null;
    const estimatedHarvestKg = Math.round(crop.avgYieldPerAcreKg * input.landSizeAcres);
    const estimatedRevenueLKR =
      farmgatePrice !== null ? Math.round(estimatedHarvestKg * farmgatePrice) : null;

    return {
      crop,
      suitabilityStatus,
      suitabilityScore: totalScore,
      factors,
      suitableSeason: crop.suitableSeasons.join(", "),
      cultivationDurationDays: `${crop.durationDays.min}–${crop.durationDays.max} days`,
      waterRequirement: crop.waterRequirement,
      nationalDemandStatus: demandStatus,
      oversupplyRisk,
      expectedMarketPriceLKR: farmgatePrice,
      estimatedHarvestKg,
      estimatedRevenueLKR,
      explanation: `${crop.departmentOfAgriGuide} (${crop.source} dataset)`,
      dataSources: [
        `Crop metadata: ${crop.source}`,
        `Baseline demand/supply: ${crop.baselineSource}`,
      ],
      source: crop.source,
      asOfDate: crop.baselineAsOf,
      verified: crop.source !== "demo",
      alternativeCrops: [],
    };
  });

  // Attach verified-from-DB alternatives when oversupplyRisk is flagged
  const byId = new Map(rawResults.map((r) => [r.crop.id, r]));
  for (const r of rawResults) {
    if (r.oversupplyRisk && r.crop.substitutesOnOversupply.length > 0) {
      r.alternativeCrops = r.crop.substitutesOnOversupply
        .map((subId) => byId.get(subId))
        .filter((sub): sub is RecommendationResult => Boolean(sub && !sub.oversupplyRisk && (sub.suitabilityScore ?? 0) >= 60))
        .slice(0, 3)
        .map((sub) => ({
          cropId: sub.crop.id,
          cropName: sub.crop.name,
          reason: `Suitability ${sub.suitabilityScore}/100 with ${sub.nationalDemandStatus} market outlook.`,
        }));
    }
  }

  return rawResults.sort((a, b) => (b.suitabilityScore ?? 0) - (a.suitabilityScore ?? 0));
}
