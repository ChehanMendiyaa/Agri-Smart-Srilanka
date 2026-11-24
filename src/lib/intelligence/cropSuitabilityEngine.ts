import { SRI_LANKA_CROPS, CropData, getCropById } from "../data/sriLankaCrops";
import { SRI_LANKA_DISTRICTS, DistrictData, getDistrictById } from "../data/sriLankaDistricts";

export interface FarmEvaluationInput {
  districtId: string;
  dsDivision?: string;
  agroZone?: string;
  elevationM?: number;
  soilType?: string;
  soilPh?: number;
  waterSource?: "Rainfed" | "Irrigated (Major Tank)" | "Irrigated (Minor Tank / Well)" | "Drip / Sprinkler" | "Tube Well";
  landSizeAcres: number;
  currentSeason: "Maha" | "Yala";
  landType?: "Lowland (Paddy Field)" | "Upland / Highlands" | "Homegarden";
  expectedCultivationMonths?: number;
}

export type SuitabilityStatus =
  | "Highly Suitable"
  | "Suitable"
  | "Conditionally Suitable"
  | "Not Recommended"
  | "Insufficient Information";

export interface FactorScore {
  name: string;
  score: number; // 0 - 100
  weight: number;
  weightedScore: number;
  status: "Optimal" | "Acceptable" | "Suboptimal" | "Restricted";
  comment: string;
}

export interface RecommendationResult {
  crop: CropData;
  suitabilityStatus: SuitabilityStatus;
  suitabilityScore: number; // 0 - 100
  factors: FactorScore[];
  suitableSeason: string;
  cultivationDurationDays: string;
  waterRequirement: string;
  nationalDemandStatus: CropData["nationalDemandStatus"];
  oversupplyRisk: boolean;
  expectedMarketPriceLKR: number;
  estimatedHarvestKg: number;
  estimatedRevenueLKR: number;
  explanation: string;
  dataSources: string[];
  alternativeCrops?: {
    crop: CropData;
    reason: string;
    expectedGain: string;
  }[];
}

export function evaluateCropsForFarm(input: FarmEvaluationInput): RecommendationResult[] {
  const district = getDistrictById(input.districtId) || SRI_LANKA_DISTRICTS[0];

  const elevation = input.elevationM ?? district.elevationMeters;
  const agroZone = input.agroZone || district.agroZones[0];
  const climateZone = district.climateZone;
  const soil = input.soilType || district.primarySoilTypes[0];
  const soilPh = input.soilPh ?? 6.2;
  const waterSource = input.waterSource || "Irrigated (Major Tank)";
  const landType = input.landType || "Upland / Highlands";

  const results: RecommendationResult[] = SRI_LANKA_CROPS.map((crop) => {
    const factors: FactorScore[] = [];

    // 1. Agro-ecological Zone Suitability (Weight 20%)
    let agroZoneScore = 50;
    let agroZoneStatus: FactorScore["status"] = "Acceptable";
    let agroZoneComment = `Zone ${agroZone} has moderate compatibility with ${crop.name}.`;

    const matchesSpecificZone = crop.suitableAgroZones.some(
      (z) => agroZone.startsWith(z) || z.startsWith(agroZone)
    );
    const matchesClimateZone = crop.climateZones.includes(climateZone);

    if (matchesSpecificZone) {
      agroZoneScore = 100;
      agroZoneStatus = "Optimal";
      agroZoneComment = `Directly recommended for agro-ecological zone ${agroZone} (${climateZone}).`;
    } else if (matchesClimateZone) {
      agroZoneScore = 75;
      agroZoneStatus = "Acceptable";
      agroZoneComment = `Adaptable within ${climateZone} microclimates.`;
    } else {
      agroZoneScore = 20;
      agroZoneStatus = "Restricted";
      agroZoneComment = `Outside primary climatic belt (requires microclimate management).`;
    }
    factors.push({
      name: "Agro-Ecological Zone",
      score: agroZoneScore,
      weight: 0.2,
      weightedScore: agroZoneScore * 0.2,
      status: agroZoneStatus,
      comment: agroZoneComment,
    });

    // 2. Soil & pH Compatibility (Weight 15%)
    let soilScore = 60;
    let soilStatus: FactorScore["status"] = "Acceptable";
    let soilComment = `Soil condition is manageable for ${crop.name}.`;

    const soilMatch = crop.suitableSoilTypes.some((st) =>
      soil.toLowerCase().includes(st.toLowerCase().slice(0, 5))
    );
    const phMatch = soilPh >= crop.soilPhRange.min && soilPh <= crop.soilPhRange.max;

    if (soilMatch && phMatch) {
      soilScore = 100;
      soilStatus = "Optimal";
      soilComment = `Soil type '${soil}' and pH ${soilPh} are within prime agronomic range (${crop.soilPhRange.min}-${crop.soilPhRange.max}).`;
    } else if (soilMatch || phMatch) {
      soilScore = 70;
      soilStatus = "Acceptable";
      soilComment = `Soil is compatible; soil conditioning recommended for target pH (${crop.soilPhRange.min}-${crop.soilPhRange.max}).`;
    } else {
      soilScore = 30;
      soilStatus = "Suboptimal";
      soilComment = `Soil pH ${soilPh} differs from preferred ${crop.soilPhRange.min}-${crop.soilPhRange.max}. Soil amendment required.`;
    }
    factors.push({
      name: "Soil & pH Compatibility",
      score: soilScore,
      weight: 0.15,
      weightedScore: soilScore * 0.15,
      status: soilStatus,
      comment: soilComment,
    });

    // 3. Elevation & Temperature (Weight 15%)
    let elevScore = 60;
    let elevStatus: FactorScore["status"] = "Acceptable";
    let elevComment = `Elevation is acceptable.`;

    const inElevation =
      elevation >= crop.elevationRangeM.min && elevation <= crop.elevationRangeM.max;
    const diffElev = Math.min(
      Math.abs(elevation - crop.elevationRangeM.min),
      Math.abs(elevation - crop.elevationRangeM.max)
    );

    if (inElevation) {
      elevScore = 100;
      elevStatus = "Optimal";
      elevComment = `Elevation ${elevation}m aligns with prime agronomic range (${crop.elevationRangeM.min}m - ${crop.elevationRangeM.max}m).`;
    } else if (diffElev < 300) {
      elevScore = 65;
      elevStatus = "Suboptimal";
      elevComment = `Elevation ${elevation}m is near optimal bounds (${crop.elevationRangeM.min}-${crop.elevationRangeM.max}m).`;
    } else {
      elevScore = 20;
      elevStatus = "Restricted";
      elevComment = `Elevation ${elevation}m is outside standard threshold (${crop.elevationRangeM.min}-${crop.elevationRangeM.max}m).`;
    }
    factors.push({
      name: "Elevation & Temperature",
      score: elevScore,
      weight: 0.15,
      weightedScore: elevScore * 0.15,
      status: elevStatus,
      comment: elevComment,
    });

    // 4. Water Availability & Land Type (Weight 20%)
    let waterScore = 70;
    let waterStatus: FactorScore["status"] = "Acceptable";
    let waterComment = "Adequate water for general growth.";

    if (crop.waterRequirement === "Flooded") {
      if (landType === "Lowland (Paddy Field)" && waterSource !== "Rainfed") {
        waterScore = 100;
        waterStatus = "Optimal";
        waterComment = "Lowland terrain with secure irrigation is ideal for flooded cultivation.";
      } else if (landType === "Lowland (Paddy Field)" && waterSource === "Rainfed") {
        waterScore = 65;
        waterStatus = "Acceptable";
        waterComment = "Rainfed lowland paddy depends on seasonal Maha monsoonal distribution.";
      } else {
        waterScore = 30;
        waterStatus = "Suboptimal";
        waterComment = "Paddy on upland terrain requires specialized water ponding or terracing.";
      }
    } else if (crop.waterRequirement === "High") {
      if (waterSource.includes("Irrigated") || waterSource.includes("Drip")) {
        waterScore = 95;
        waterStatus = "Optimal";
        waterComment = "High water demand crop supported by active irrigation infrastructure.";
      } else {
        waterScore = 45;
        waterStatus = "Suboptimal";
        waterComment = "High water demanding crop under rainfed conditions risks moisture stress.";
      }
    } else {
      // Medium or Low water requirement
      waterScore = 90;
      waterStatus = "Optimal";
      waterComment = `Crop has moderate to low moisture demand; easily sustained with ${waterSource}.`;
    }
    factors.push({
      name: "Water & Terrain Compatibility",
      score: waterScore,
      weight: 0.2,
      weightedScore: waterScore * 0.2,
      status: waterStatus,
      comment: waterComment,
    });

    // 5. Seasonal Cycle (Maha / Yala) (Weight 15%)
    let seasonScore = 70;
    let seasonStatus: FactorScore["status"] = "Acceptable";
    let seasonComment = "Season is standard for this crop.";

    if (crop.suitableSeasons.includes("Both") || crop.suitableSeasons.includes(input.currentSeason)) {
      seasonScore = 100;
      seasonStatus = "Optimal";
      seasonComment = `Optimal timing for the ${input.currentSeason} cultivation calendar.`;
    } else {
      seasonScore = 40;
      seasonStatus = "Suboptimal";
      seasonComment = `Primarily intended for ${crop.suitableSeasons.join("/")} season instead of ${input.currentSeason}.`;
    }
    factors.push({
      name: "Seasonal Alignment",
      score: seasonScore,
      weight: 0.15,
      weightedScore: seasonScore * 0.15,
      status: seasonStatus,
      comment: seasonComment,
    });

    // 6. National Demand & Market Profitability (Weight 15%)
    let marketScore = 70;
    let marketStatus: FactorScore["status"] = "Acceptable";
    let marketComment = "Normal market liquidity.";

    if (crop.nationalDemandStatus === "Severe Shortage") {
      marketScore = 100;
      marketStatus = "Optimal";
      marketComment = "High national deficit ensures premium farmgate prices and guaranteed absorption.";
    } else if (crop.nationalDemandStatus === "High Demand") {
      marketScore = 90;
      marketStatus = "Optimal";
      marketComment = "Robust national consumption with sustained wholesale stability.";
    } else if (crop.nationalDemandStatus === "Oversupply Risk") {
      marketScore = 45;
      marketStatus = "Restricted";
      marketComment = "High risk of regional glut and price drop at wholesale economic centers.";
    }
    factors.push({
      name: "National Demand & Economics",
      score: marketScore,
      weight: 0.15,
      weightedScore: marketScore * 0.15,
      status: marketStatus,
      comment: marketComment,
    });

    // Calculate Final Total Score
    const totalScore = Math.round(
      factors.reduce((acc, curr) => acc + curr.weightedScore, 0)
    );

    let status: SuitabilityStatus = "Not Recommended";
    if (totalScore >= 82) status = "Highly Suitable";
    else if (totalScore >= 68) status = "Suitable";
    else if (totalScore >= 50) status = "Conditionally Suitable";

    // Estimated yield & revenue
    const estimatedHarvestKg = Math.round(crop.avgYieldPerAcreKg * input.landSizeAcres);
    const estimatedRevenueLKR = Math.round(estimatedHarvestKg * crop.expectedFarmgatePriceLKR);

    // Alternative crops when oversupply risk is detected
    let alternatives: RecommendationResult["alternativeCrops"] = undefined;
    if (crop.nationalDemandStatus === "Oversupply Risk" && totalScore >= 60) {
      alternatives = crop.substitutesOnOversupply
        .map((subId) => getCropById(subId))
        .filter((sub): sub is CropData => !!sub)
        .slice(0, 2)
        .map((altCrop) => ({
          crop: altCrop,
          reason: `High market demand with Rs. ${altCrop.expectedFarmgatePriceLKR}/kg farmgate price vs Rs. ${crop.expectedFarmgatePriceLKR}/kg for ${crop.name}. Protects against anticipated glut.`,
          expectedGain: `+Rs. ${(
            altCrop.avgYieldPerAcreKg * altCrop.expectedFarmgatePriceLKR * input.landSizeAcres -
            estimatedRevenueLKR
          ).toLocaleString()} est. net differential`,
        }));
    }

    const explanation = `Evaluated for ${district.name} (${agroZone}, ${elevation}m elevation) under ${input.currentSeason} season. Agronomic suitability score: ${totalScore}/100. ${crop.departmentOfAgriGuide}`;

    return {
      crop,
      suitabilityStatus: status,
      suitabilityScore: totalScore,
      factors,
      suitableSeason: crop.suitableSeasons.join(" & "),
      cultivationDurationDays: `${crop.durationDays.min} - ${crop.durationDays.max} days`,
      waterRequirement: crop.waterRequirement,
      nationalDemandStatus: crop.nationalDemandStatus,
      oversupplyRisk: crop.nationalDemandStatus === "Oversupply Risk",
      expectedMarketPriceLKR: crop.expectedFarmgatePriceLKR,
      estimatedHarvestKg,
      estimatedRevenueLKR,
      explanation,
      dataSources: [
        "Department of Agriculture Sri Lanka (DOA)",
        "Agro-Ecological Region Map of Sri Lanka (Natural Resources Management Centre)",
        "Hector Kobbekaduwa Agrarian Research and Training Institute (HARTI)",
      ],
      alternativeCrops: alternatives,
    };
  });

  // Sort by suitability score descending
  return results.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
}
