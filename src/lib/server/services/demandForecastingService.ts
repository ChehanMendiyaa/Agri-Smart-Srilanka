import "server-only";
import { cultivationRepo, referenceRepo } from "@/lib/server/repositories";
import { DemandBaseline, ProductionStat } from "@/lib/server/models";
import { connectDB } from "@/lib/server/db";

export interface DemandSupplyForecast {
  cropId: string;
  cropName: string;
  category: string;
  baselineDemandMT: number;
  baselineSupplyMT: number;
  registeredSupplyMT: number;
  totalProjectedSupplyMT: number;
  gapMT: number;
  gapPercentage: number;
  status: "Severe Shortage" | "Shortage" | "Balanced" | "Oversupply Risk" | "Severe Glut";
  latestWholesalePriceLKR: number | null;
  priceTrend: "Upward" | "Stable" | "Downward";
  baselineSource: string;
  baselineAsOf: string;
  confidenceLabel: string;
  productionStatVerified: boolean;
  verifiedYieldKgPerHa: number | null;
  demandBaselineVerified: boolean;
  unverifiedNotes: string[];
  topProducingDistricts: { district: string; volumeMT: number }[];
  monthlyTrend: {
    month: string;
    demandMT: number;
    baselineSupplyMT: number;
    registeredSupplyMT: number;
  }[];
  recommendation: string;
}

export interface NationalForecastSummary {
  season: "Maha 2026/27" | "Yala 2027";
  totalRegisteredAcres: number;
  totalBaselineSupplyMT: number;
  totalRegisteredSupplyMT: number;
  totalProjectedProductionMT: number;
  totalProjectedDemandMT: number;
  nationalSelfSufficiencyRate: number;
  criticalShortageCrops: string[];
  criticalOversupplyCrops: string[];
}

const SEASONAL_DEMAND_WEIGHTS = [1.05, 0.98, 0.96, 1.12, 1.0, 0.95, 0.97, 1.02, 0.99, 1.04, 1.08, 1.15];
const SEASONAL_SUPPLY_WEIGHTS = [1.18, 1.25, 1.1, 0.85, 0.78, 0.82, 0.95, 1.15, 1.08, 0.9, 0.88, 1.06];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function generateNationalForecastFromDB(): Promise<{
  dataStatus: "DB_BASELINE_PLUS_REGISTERED";
  dataCoverage: string;
  summary: NationalForecastSummary;
  cropForecasts: DemandSupplyForecast[];
}> {
  await connectDB();
  const [crops, districts, supplyAggs, cultivations, latestPrices, prodStats, demandStats] =
    await Promise.all([
      referenceRepo.listCrops(false),
      referenceRepo.listDistricts(false),
      cultivationRepo.aggregateRegisteredSupplyByCrop(),
      cultivationRepo.listAll(),
      referenceRepo.listMarketPrices({ latestOnly: true }),
      ProductionStat.find({ districtId: "national" }).sort({ year: -1 }).lean(),
      DemandBaseline.find({ districtId: "national" }).lean(),
    ]);

  const prodMap = new Map<string, (typeof prodStats)[number]>();
  for (const ps of prodStats) {
    if (!prodMap.has(ps.cropId)) prodMap.set(ps.cropId, ps);
  }
  const demMap = new Map(demandStats.map((d) => [d.cropId, d]));

  const supplyMap = new Map(supplyAggs.map((s) => [s.cropId, s]));
  const priceMap = new Map<string, { wholesale: number; trend: string }>();
  for (const p of latestPrices.prices) {
    if (!priceMap.has(p.cropId)) {
      priceMap.set(p.cropId, { wholesale: p.wholesale, trend: p.trend });
    }
  }

  // Monthly registered harvest by cropId + month index
  const monthlyRegMap = new Map<string, number[]>();
  for (const cult of cultivations) {
    if (cult.status === "Harvested") continue;
    const mIdx = new Date(cult.expectedHarvestDate).getUTCMonth();
    const arr = monthlyRegMap.get(cult.cropId) ?? Array(12).fill(0);
    arr[mIdx] += cult.expectedYieldKg / 1000;
    monthlyRegMap.set(cult.cropId, arr);
  }

  const cropForecasts: DemandSupplyForecast[] = crops.map((crop) => {
    const agg = supplyMap.get(crop.id);
    const registeredSupplyMT = Math.round(((agg?.totalExpectedKg ?? 0) / 1000) * 100) / 100;
    const baselineDemandMT = crop.baselineDemandMT;
    const baselineSupplyMT = crop.baselineSupplyMT;
    const totalProjectedSupplyMT =
      Math.round((baselineSupplyMT + registeredSupplyMT) * 100) / 100;

    const gapMT = Math.round((baselineDemandMT - totalProjectedSupplyMT) * 100) / 100;
    const gapPercentage =
      baselineDemandMT > 0 ? Math.round((gapMT / baselineDemandMT) * 100) : 0;

    let status: DemandSupplyForecast["status"] = "Balanced";
    if (gapPercentage > 25) status = "Severe Shortage";
    else if (gapPercentage > 8) status = "Shortage";
    else if (gapPercentage < -20) status = "Severe Glut";
    else if (gapPercentage < -8) status = "Oversupply Risk";

    const priceInfo = priceMap.get(crop.id);
    const priceTrend: DemandSupplyForecast["priceTrend"] =
      priceInfo?.trend === "Up"
        ? "Upward"
        : priceInfo?.trend === "Down"
          ? "Downward"
          : status === "Severe Shortage" || status === "Shortage"
            ? "Upward"
            : status === "Severe Glut" || status === "Oversupply Risk"
              ? "Downward"
              : "Stable";

    const matchingDistricts = districts
      .filter((d) =>
        crop.suitableAgroZones.some((az) =>
          d.agroZones.some((daz) => daz.startsWith(az.slice(0, 2)))
        )
      )
      .slice(0, 4);

    const distPool = matchingDistricts.length > 0 ? matchingDistricts : districts.slice(0, 4);
    const topProducingDistricts = distPool.map((d, i) => ({
      district: d.name,
      volumeMT: Math.round(totalProjectedSupplyMT * Math.max(0.1, 0.4 - i * 0.09)),
    }));

    const regMonthly = monthlyRegMap.get(crop.id) ?? Array(12).fill(0);
    const monthlyTrend = MONTHS.map((month, idx) => ({
      month,
      demandMT: Math.round((baselineDemandMT / 12) * SEASONAL_DEMAND_WEIGHTS[idx]),
      baselineSupplyMT: Math.round((baselineSupplyMT / 12) * SEASONAL_SUPPLY_WEIGHTS[idx]),
      registeredSupplyMT: Math.round(regMonthly[idx] * 10) / 10,
    }));

    const recommendation =
      status === "Severe Glut" || status === "Oversupply Risk"
        ? `Oversupply outlook (${Math.abs(gapPercentage)}% above baseline demand). Advise new growers toward ${
            crop.substitutesOnOversupply.join(", ") || "alternative crops"
          }.`
        : status === "Severe Shortage" || status === "Shortage"
          ? `Supply deficit (${gapPercentage}% below demand). Prioritize suitable agro-zones for ${crop.name}.`
          : `Supply and demand are within balanced seasonal range.`;

    const pStat = prodMap.get(crop.id);
    const dStat = demMap.get(crop.id);
    const unverifiedNotes: string[] = [];
    if (!pStat?.verified) unverifiedNotes.push("National crop production baseline unverified (awaiting DCS CSV)");
    if (!dStat?.verified) unverifiedNotes.push("Per-capita crop consumption baseline unverified");

    return {
      cropId: crop.id,
      cropName: crop.name,
      category: crop.category,
      baselineDemandMT,
      baselineSupplyMT,
      registeredSupplyMT,
      totalProjectedSupplyMT,
      gapMT,
      gapPercentage,
      status,
      latestWholesalePriceLKR: priceInfo?.wholesale ?? null,
      priceTrend,
      baselineSource: pStat?.verified
        ? `World Bank (${pStat.sourceId}) + Demo Crop Baseline`
        : crop.baselineSource || crop.source || "demo",
      baselineAsOf: pStat?.asOfDate
        ? new Date(pStat.asOfDate).toISOString()
        : new Date(crop.baselineAsOf).toISOString(),
      confidenceLabel:
        pStat?.verified && dStat?.verified
          ? "Verified national baseline + live registered plots"
          : "Unverified crop baseline + live registered plots",
      productionStatVerified: Boolean(pStat?.verified),
      verifiedYieldKgPerHa: pStat?.averageYieldKgPerHa ?? null,
      demandBaselineVerified: Boolean(dStat?.verified),
      unverifiedNotes,
      topProducingDistricts,
      monthlyTrend,
      recommendation,
    };
  });

  const totalRegisteredAcres =
    Math.round(supplyAggs.reduce((sum, s) => sum + s.totalAcres, 0) * 100) / 100;
  const totalBaselineSupplyMT = Math.round(
    cropForecasts.reduce((sum, c) => sum + c.baselineSupplyMT, 0)
  );
  const totalRegisteredSupplyMT =
    Math.round(cropForecasts.reduce((sum, c) => sum + c.registeredSupplyMT, 0) * 100) / 100;
  const totalProjectedProductionMT =
    Math.round((totalBaselineSupplyMT + totalRegisteredSupplyMT) * 100) / 100;
  const totalProjectedDemandMT = Math.round(
    cropForecasts.reduce((sum, c) => sum + c.baselineDemandMT, 0)
  );

  return {
    dataStatus: "DB_BASELINE_PLUS_REGISTERED",
    dataCoverage:
      "Separates verified/demo crop baselines from live registered farmer cultivations in MongoDB.",
    summary: {
      season: "Maha 2026/27",
      totalRegisteredAcres,
      totalBaselineSupplyMT,
      totalRegisteredSupplyMT,
      totalProjectedProductionMT,
      totalProjectedDemandMT,
      nationalSelfSufficiencyRate:
        totalProjectedDemandMT > 0
          ? Math.round((totalProjectedProductionMT / totalProjectedDemandMT) * 1000) / 10
          : 0,
      criticalShortageCrops: cropForecasts
        .filter((c) => c.status === "Severe Shortage" || c.status === "Shortage")
        .map((c) => c.cropName),
      criticalOversupplyCrops: cropForecasts
        .filter((c) => c.status === "Severe Glut" || c.status === "Oversupply Risk")
        .map((c) => c.cropName),
    },
    cropForecasts,
  };
}
