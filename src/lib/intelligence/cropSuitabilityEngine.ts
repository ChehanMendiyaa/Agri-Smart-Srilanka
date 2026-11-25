import { SRI_LANKA_CROPS, CropData } from "../data/sriLankaCrops";

export interface FarmEvaluationInput {
  districtId: string;
  dsDivision?: string;
  gnDivision?: string;
  latitude?: number;
  longitude?: number;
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
  score: number;
  weight: number;
  weightedScore: number;
  status: "Optimal" | "Acceptable" | "Suboptimal" | "Restricted";
  comment: string;
}

export interface RecommendationResult {
  crop: CropData;
  suitabilityStatus: SuitabilityStatus;
  suitabilityScore: number | null;
  factors: FactorScore[];
  suitableSeason: string;
  cultivationDurationDays: string;
  waterRequirement: string;
  nationalDemandStatus: CropData["nationalDemandStatus"] | "Unverified";
  oversupplyRisk: boolean | null;
  expectedMarketPriceLKR: number | null;
  estimatedHarvestKg: number | null;
  estimatedRevenueLKR: number | null;
  explanation: string;
  dataSources: string[];
  alternativeCrops?: { crop: CropData; reason: string; expectedGain: string }[];
}

/**
 * The bundled crop catalogue is illustrative and does not carry reviewed rule-level citations.
 * Consequently this engine intentionally withholds suitability, price and yield results.
 * Populate it only after each agronomic rule has an authoritative source and review date.
 */
export function evaluateCropsForFarm(_input: FarmEvaluationInput): RecommendationResult[] {
  return SRI_LANKA_CROPS.map((crop) => ({
    crop,
    suitabilityStatus: "Insufficient Information",
    suitabilityScore: null,
    factors: [],
    suitableSeason: "Requires verified crop guidance",
    cultivationDurationDays: "Not verified",
    waterRequirement: "Not verified",
    nationalDemandStatus: "Unverified",
    oversupplyRisk: null,
    expectedMarketPriceLKR: null,
    estimatedHarvestKg: null,
    estimatedRevenueLKR: null,
    explanation: "No farm-specific assessment is available. The crop catalogue contains demonstration entries without source-reviewed suitability rules. Add verified farm measurements and current Department of Agriculture guidance before scoring.",
    dataSources: [],
  }));
}
