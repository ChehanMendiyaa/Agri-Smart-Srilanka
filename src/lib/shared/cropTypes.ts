export interface CropDTO {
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
  baselineAsOf: string;
  source: string;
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
  crop: CropDTO;
  suitabilityStatus: SuitabilityStatus;
  suitabilityScore: number | null;
  factors: FactorScore[];
  suitableSeason: string;
  cultivationDurationDays: string;
  waterRequirement: string;
  nationalDemandStatus: "Shortage" | "Balanced" | "Oversupply Risk" | "Severe Glut" | "Unverified";
  oversupplyRisk: boolean;
  expectedMarketPriceLKR: number | null;
  estimatedHarvestKg: number | null;
  estimatedRevenueLKR: number | null;
  explanation: string;
  dataSources: string[];
  source: string;
  asOfDate: string;
  verified: boolean;
  alternativeCrops: { cropId: string; cropName: string; reason: string }[];
}
