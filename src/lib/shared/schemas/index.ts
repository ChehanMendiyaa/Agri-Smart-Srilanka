import { z } from "zod";

export const roleSchema = z.enum(["farmer", "government", "buyer", "admin"]);
export type UserRole = z.infer<typeof roleSchema>;

export const languageSchema = z.enum(["en", "si", "ta"]);
export type AppLanguage = z.infer<typeof languageSchema>;

export const dataSourceTagSchema = z.enum(["demo", "user", "admin", "imported", "ai", "kb"]);

export const passwordSchema = z
  .string()
  .min(8)
  .max(128)
  .refine((value) => new TextEncoder().encode(value).length <= 72, {
    message: "Password must not exceed 72 UTF-8 bytes.",
  });

export const geoPointSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
});

export const userCreateSchema = z.object({
  email: z.string().trim().email(),
  password: passwordSchema.optional(),
  role: roleSchema.default("farmer"),
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(7).max(24),
  district: z.string().trim().max(80).optional(),
  organization: z.string().trim().max(160).optional(),
  language: languageSchema.default("en"),
  active: z.boolean().default(true),
});

export const farmInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  districtId: z.string().trim().min(1).max(80),
  dsDivision: z.string().trim().min(1).max(120),
  gnDivision: z.string().trim().max(120).optional(),
  agroZone: z.string().trim().min(1).max(40),
  elevationM: z.number().min(0).max(3000),
  location: geoPointSchema,
  landSizeAcres: z.number().positive().max(10000),
  soilType: z.string().trim().min(1).max(120),
  soilPh: z.number().min(3).max(10).default(6.2),
  waterSource: z.string().trim().min(1).max(120),
  landType: z.string().trim().min(1).max(120),
});

export const cultivationStatusSchema = z.enum([
  "Planned",
  "Vegetative",
  "Flowering",
  "Maturity",
  "Harvesting",
  "Partly Contracted",
  "Contracted",
  "Harvested",
]);

export const cultivationInputSchema = z
  .object({
    farmId: z.string().trim().min(1),
    cropId: z.string().trim().min(1),
    acres: z.number().positive().max(10000),
    plantedDate: z.string().trim().min(4),
    expectedHarvestDate: z.string().trim().min(4),
    expectedYieldKg: z.number().nonnegative().optional(),
    status: cultivationStatusSchema.default("Vegetative"),
  })
  .refine(
    (v) => new Date(v.plantedDate).getTime() <= new Date(v.expectedHarvestDate).getTime(),
    { message: "Planted date must be before expected harvest date.", path: ["expectedHarvestDate"] }
  );

export const harvestGradeSchema = z.enum([
  "Grade A (Export / Supermarket)",
  "Grade B (Standard Market)",
  "Grade C (Processing)",
]);

export const harvestListingStatusSchema = z.enum([
  "Available",
  "Under Negotiation",
  "Sold Out",
  "Withdrawn",
]);

export const harvestListingInputSchema = z.object({
  cultivationId: z.string().trim().min(1),
  cropId: z.string().trim().min(1),
  quantityKg: z.number().positive().max(1_000_000),
  expectedDate: z.string().trim().min(4),
  askingPricePerKg: z.number().positive().max(100_000),
  grade: harvestGradeSchema,
});

export const buyerRequirementStatusSchema = z.enum([
  "Active Seeking",
  "Partially Fulfilled",
  "Closed",
]);

export const buyerRequirementInputSchema = z.object({
  cropId: z.string().trim().min(1),
  targetQuantityKg: z.number().positive().max(5_000_000),
  deadline: z.string().trim().min(4),
  preferredDistricts: z.array(z.string().trim().min(1)).min(1),
  maxPricePerKg: z.number().positive().max(100_000),
  quality: z.string().trim().min(2).max(500),
});

export const offerStatusSchema = z.enum(["pending", "accepted", "rejected", "withdrawn"]);

export const offerInputSchema = z
  .object({
    listingId: z.string().trim().min(1).optional(),
    requirementId: z.string().trim().min(1).optional(),
    toUserId: z.string().trim().min(1),
    quantityKg: z.number().positive().max(5_000_000),
    pricePerKg: z.number().positive().max(100_000),
    message: z.string().trim().max(500).optional(),
  })
  .refine((v) => Boolean(v.listingId || v.requirementId), {
    message: "Either listingId or requirementId is required.",
  });

export const orderStatusSchema = z.enum([
  "Confirmed",
  "In Transit",
  "Delivered",
  "Cancelled",
]);

export const diseaseReportInputSchema = z.object({
  farmId: z.string().trim().optional(),
  districtId: z.string().trim().min(1),
  cropId: z.string().trim().min(1),
  diseaseName: z.string().trim().min(1).max(160),
  pathogenType: z.string().trim().min(1).max(80),
  screeningScore: z.number().min(0).max(100).optional(),
  /** @deprecated Use screeningScore. */
  confidence: z.number().min(0).max(100).optional(),
  source: z.enum(["ai", "kb"]),
  imageRef: z.string().trim().max(500).optional(),
}).refine((value) => value.screeningScore !== undefined || value.confidence !== undefined, {
  message: "screeningScore is required.",
  path: ["screeningScore"],
});

export const diseaseKnowledgeInputSchema = z.object({
  id: z.string().trim().min(1).max(120),
  cropId: z.string().trim().min(1).max(80),
  cropName: z.string().trim().min(1).max(120),
  cropNameTamil: z.string().trim().max(120).optional(),
  diseaseName: z.string().trim().min(1).max(180),
  sinhalaName: z.string().trim().min(1).max(180),
  tamilName: z.string().trim().max(180).nullable().default(null),
  pathogenType: z.enum(["Fungal", "Bacterial", "Viral", "Nematode", "Physiological"]),
  confidenceScore: z.number().finite().nullable().default(null),
  symptoms: z.array(z.string().trim().min(1)).default([]),
  symptomsSinhala: z.array(z.string().trim().min(1)).default([]),
  symptomsTamil: z.array(z.string().trim().min(1)).default([]),
  causesAndFavoredConditions: z.string().default(""),
  preventionMethods: z.array(z.string().trim().min(1)).default([]),
  verifiedTreatments: z.array(z.string().trim().min(1)).default([]),
  preventionMethodsSinhala: z.array(z.string().trim().min(1)).optional(),
  preventionMethodsTamil: z.array(z.string().trim().min(1)).optional(),
  verifiedTreatmentsSinhala: z.array(z.string().trim().min(1)).optional(),
  verifiedTreatmentsTamil: z.array(z.string().trim().min(1)).optional(),
  urgencyLevel: z.enum(["Critical", "High", "Moderate", "Low"]).nullable().default(null),
  officerContactAdvice: z.string().default(""),
  sampleImage: z.string().trim().max(500).optional(),
  source: z.string().trim().min(1).max(240),
  sourceUrl: z.string().trim().url(),
  retrievedAt: z.coerce.date(),
  asOfDate: z.coerce.date(),
  verified: z.boolean().default(false),
  verifiedBy: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  verifiedAt: z.coerce.date().optional(),
});

export const diseaseKnowledgeUpdateSchema = diseaseKnowledgeInputSchema.omit({ id: true });

export const notificationTypeSchema = z.enum([
  "weather",
  "oversupply",
  "disease",
  "marketplace",
  "directive",
  "system",
]);

export const severitySchema = z.enum(["INFO", "WARNING", "CRITICAL"]);

export const directiveInputSchema = z.object({
  title: z.string().trim().min(3).max(180),
  body: z.string().trim().min(5).max(4000),
  targetDistricts: z.array(z.string().trim().min(1)).default([]),
  targetRoles: z.array(roleSchema).min(1),
  validUntil: z.string().trim().min(4),
});

export const marketSchema = z.object({
  id: z.string().trim().min(1),
  code: z.string().trim().min(2).max(20),
  name: z.string().trim().min(2).max(160),
  districtId: z.string().trim().min(1),
  coordinates: geoPointSchema,
  transportRatePerKmPerMT: z.number().positive().default(180),
  active: z.boolean().default(true),
  source: z.string().trim().default("demo"),
});

export const marketPriceInputSchema = z.object({
  marketId: z.string().trim().min(1),
  cropId: z.string().trim().min(1),
  date: z.string().trim().min(4),
  farmgate: z.number().nonnegative(),
  wholesale: z.number().nonnegative(),
  retail: z.number().nonnegative(),
  priceChangeDailyPct: z.number().default(0),
  trend: z.enum(["Up", "Down", "Stable"]).default("Stable"),
  volumeTradedMT: z.number().nonnegative().default(0),
  source: z.string().trim().min(1).default("demo"),
  asOf: z.string().trim().min(4),
});

export const districtSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  sinhalaName: z.string().trim().min(1),
  tamilName: z.string().trim().min(1),
  province: z.string().trim().min(1),
  agroZones: z.array(z.string()).min(1),
  climateZone: z.enum(["Wet Zone", "Intermediate Zone", "Dry Zone"]),
  primarySoilTypes: z.array(z.string()).min(1),
  elevationMeters: z.number().nonnegative(),
  avgRainfallMahaMm: z.number().nonnegative(),
  avgRainfallYalaMm: z.number().nonnegative(),
  avgTempCelsius: z.number(),
  coordinates: z.object({ lat: z.number(), lng: z.number() }),
  dsDivisions: z.array(z.string()),
  majorCrops: z.array(z.string()),
  source: z.string().default("demo"),
  active: z.boolean().default(true),
});

export const cropSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  sinhalaName: z.string().trim().min(1),
  tamilName: z.string().trim().min(1),
  category: z.enum([
    "Paddy",
    "Up-Country Vegetable",
    "Low-Country Vegetable",
    "Grain & Legume",
    "Spice & Export",
    "Fruit",
  ]),
  suitableAgroZones: z.array(z.string()).min(1),
  climateZones: z.array(z.enum(["Wet Zone", "Intermediate Zone", "Dry Zone"])).min(1),
  suitableSoilTypes: z.array(z.string()).min(1),
  soilPhRange: z.object({ min: z.number(), max: z.number() }),
  elevationRangeM: z.object({ min: z.number(), max: z.number() }),
  optimumTempC: z.object({ min: z.number(), max: z.number() }),
  waterRequirement: z.enum(["Low", "Medium", "High", "Flooded"]),
  suitableSeasons: z.array(z.enum(["Maha", "Yala", "Both"])).min(1),
  durationDays: z.object({ min: z.number().positive(), max: z.number().positive() }),
  avgYieldPerAcreKg: z.number().positive(),
  substitutesOnOversupply: z.array(z.string()).default([]),
  departmentOfAgriGuide: z.string(),
  baselineDemandMT: z.number().nonnegative().default(12000),
  baselineSupplyMT: z.number().nonnegative().default(11500),
  baselineSource: z.string().default("demo"),
  baselineAsOf: z.string().default("2026-11-01"),
  image: z.string().optional(),
  source: z.string().default("demo"),
  active: z.boolean().default(true),
});
