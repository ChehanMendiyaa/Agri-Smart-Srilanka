import { SRI_LANKA_CROPS, CropData } from "../data/sriLankaCrops";
import { SRI_LANKA_DISTRICTS } from "../data/sriLankaDistricts";

export interface DemandSupplyForecast {
  cropId: string;
  cropName: string;
  category: string;
  currentNationalDemandMT: number;
  projectedNationalSupplyMT: number;
  gapMT: number; // positive = shortage, negative = oversupply
  gapPercentage: number;
  status: "Severe Shortage" | "Shortage" | "Balanced" | "Oversupply Risk" | "Severe Glut";
  priceForecastAvgLKR: number;
  priceTrend: "Upward" | "Stable" | "Downward";
  confidenceScore: number | null; // null while the input series is illustrative rather than validated
  topProducingDistricts: { district: string; volumeMT: number }[];
  monthlyTrend: { month: string; demandMT: number; projectedSupplyMT: number; estPriceLKR: number }[];
  recommendation: string;
}

export interface NationalAgricultureSummary {
  season: "Maha 2026/27" | "Yala 2027";
  totalCultivatedHectares: number;
  totalProjectedProductionMT: number;
  totalProjectedDemandMT: number;
  nationalSelfSufficiencyRate: number; // e.g. 94.2%
  criticalShortageCrops: string[];
  criticalOversupplyCrops: string[];
  districtProductionBreakdown: { district: string; sharePercentage: number; volumeMT: number }[];
  marketPriceTrends: { market: string; date: string; avgChangePct: number }[];
}

export function generateNationalDemandForecast(): {
  dataStatus: "DEMO";
  dataCoverage: string;
  summary: NationalAgricultureSummary;
  cropForecasts: DemandSupplyForecast[];
} {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const cropForecasts: DemandSupplyForecast[] = SRI_LANKA_CROPS.map((crop) => {
    // Generate realistic, consistent national demand and supply based on crop category
    let baseDemandMT = 12000;
    let baseSupplyMT = 11500;
    let priceTrend: DemandSupplyForecast["priceTrend"] = "Stable";

    if (crop.category === "Paddy") {
      baseDemandMT = 195000;
      baseSupplyMT = 210000; // Slight surplus in major Maha harvest
      priceTrend = "Stable";
    } else if (crop.id === "beans") {
      baseDemandMT = 14500;
      baseSupplyMT = 8900; // Major shortfall
      priceTrend = "Upward";
    } else if (crop.id === "carrot-nuwaraeliya") {
      baseDemandMT = 16000;
      baseSupplyMT = 21500; // Significant glut
      priceTrend = "Downward";
    } else if (crop.id === "tomato") {
      baseDemandMT = 18000;
      baseSupplyMT = 22000;
      priceTrend = "Downward";
    } else if (crop.id === "chilli") {
      baseDemandMT = 19000;
      baseSupplyMT = 15200;
      priceTrend = "Upward";
    } else if (crop.id === "big-onion") {
      baseDemandMT = 24000;
      baseSupplyMT = 17500;
      priceTrend = "Upward";
    } else if (crop.id === "potato") {
      baseDemandMT = 22000;
      baseSupplyMT = 19000;
      priceTrend = "Upward";
    } else {
      baseDemandMT = 8500;
      baseSupplyMT = 8100;
    }

    const gapMT = baseDemandMT - baseSupplyMT;
    const gapPercentage = Math.round((gapMT / baseDemandMT) * 100);

    let status: DemandSupplyForecast["status"] = "Balanced";
    if (gapPercentage > 25) status = "Severe Shortage";
    else if (gapPercentage > 8) status = "Shortage";
    else if (gapPercentage < -20) status = "Severe Glut";
    else if (gapPercentage < -8) status = "Oversupply Risk";

    // Top districts producing this crop
    const relevantDistricts = SRI_LANKA_DISTRICTS.filter((d) =>
      crop.suitableAgroZones.some((az) => d.agroZones.some((daz) => daz.startsWith(az.slice(0, 2))))
    ).slice(0, 4);

    const topProducingDistricts = (relevantDistricts.length ? relevantDistricts : SRI_LANKA_DISTRICTS.slice(0, 4)).map(
      (d, i) => ({
        district: d.name,
        volumeMT: Math.round((baseSupplyMT * (0.45 - i * 0.1))),
      })
    );

    // Monthly forecasting distribution curve
    const monthlyTrend = months.map((m, idx) => {
      // Seasonal fluctuation
      const factor = 1 + Math.sin((idx / 12) * Math.PI * 2) * 0.25;
      const supplyFactor = 1 + Math.cos((idx / 12) * Math.PI * 2) * 0.3;
      const dMT = Math.round(baseDemandMT * (factor / 12));
      const sMT = Math.round(baseSupplyMT * (supplyFactor / 12));
      const ratio = sMT / Math.max(dMT, 1);
      const estPrice = Math.round(crop.currentWholesalePriceLKR * (1.3 - ratio * 0.35));

      return {
        month: m,
        demandMT: dMT,
        projectedSupplyMT: sMT,
        estPriceLKR: Math.max(estPrice, Math.round(crop.currentWholesalePriceLKR * 0.5)),
      };
    });

    let recommendation = `Maintain balanced production and standard market monitoring for ${crop.name}.`;
    if (status === "Severe Shortage" || status === "Shortage") {
      recommendation = `EXPEDITE EXPANSION: Current cultivation volume is ${Math.abs(gapPercentage)}% below national target. Recommend expansion across suitable districts with prioritized fertilizer & credit facilities.`;
    } else if (status === "Oversupply Risk" || status === "Severe Glut") {
      recommendation = `PRODUCTION CURB ADVISED: Supply exceeds national absorption by ${Math.abs(gapPercentage)}%. Diversify cultivation into ${crop.substitutesOnOversupply.join(", ")} to stabilize farmer revenues.`;
    }

    return {
      cropId: crop.id,
      cropName: crop.name,
      category: crop.category,
      currentNationalDemandMT: baseDemandMT,
      projectedNationalSupplyMT: baseSupplyMT,
      gapMT,
      gapPercentage,
      status,
      priceForecastAvgLKR: crop.currentWholesalePriceLKR,
      priceTrend,
      confidenceScore: null,
      topProducingDistricts,
      monthlyTrend,
    recommendation: "Illustrative demo signal only. Do not use for production, procurement, or policy decisions.",
    };
  });

  const criticalShortages = cropForecasts
    .filter((c) => c.status === "Severe Shortage" || c.status === "Shortage")
    .map((c) => c.cropName);

  const criticalOversupply = cropForecasts
    .filter((c) => c.status === "Oversupply Risk" || c.status === "Severe Glut")
    .map((c) => c.cropName);

  const totalDemand = cropForecasts.reduce((acc, c) => acc + c.currentNationalDemandMT, 0);
  const totalSupply = cropForecasts.reduce((acc, c) => acc + c.projectedNationalSupplyMT, 0);

  const summary: NationalAgricultureSummary = {
    season: "Maha 2026/27",
    totalCultivatedHectares: 895400,
    totalProjectedProductionMT: totalSupply,
    totalProjectedDemandMT: totalDemand,
    nationalSelfSufficiencyRate: Math.round((totalSupply / totalDemand) * 1000) / 10,
    criticalShortageCrops: criticalShortages,
    criticalOversupplyCrops: criticalOversupply,
    districtProductionBreakdown: [
      { district: "Anuradhapura", sharePercentage: 22.4, volumeMT: Math.round(totalSupply * 0.224) },
      { district: "Polonnaruwa", sharePercentage: 18.1, volumeMT: Math.round(totalSupply * 0.181) },
      { district: "Ampara", sharePercentage: 14.6, volumeMT: Math.round(totalSupply * 0.146) },
      { district: "Kurunegala", sharePercentage: 12.2, volumeMT: Math.round(totalSupply * 0.122) },
      { district: "Nuwara Eliya", sharePercentage: 9.8, volumeMT: Math.round(totalSupply * 0.098) },
      { district: "Badulla", sharePercentage: 8.5, volumeMT: Math.round(totalSupply * 0.085) },
      { district: "Others (19 Districts)", sharePercentage: 14.4, volumeMT: Math.round(totalSupply * 0.144) },
    ],
    marketPriceTrends: [
      { market: "Dambulla Dedicated Economic Centre", date: "Today", avgChangePct: +2.4 },
      { market: "Pettah Wholesale Market", date: "Today", avgChangePct: +1.1 },
      { market: "Keppetipola Economic Centre", date: "Today", avgChangePct: -3.8 },
      { market: "Thambuththegama Market", date: "Today", avgChangePct: +0.6 },
    ],
  };

  return {
    dataStatus: "DEMO",
    dataCoverage: "Synthetic illustrative values; no verified national production or demand series is connected.",
    summary,
    cropForecasts,
  };
}
