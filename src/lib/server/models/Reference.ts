import "server-only";
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IMarketDoc extends Document {
  id: string;
  code: string;
  name: string;
  districtId: string;
  coordinates: {
    type: "Point";
    coordinates: [number, number];
  };
  transportRatePerKmPerMT: number;
  active: boolean;
  source: string;
}

const MarketSchema = new Schema<IMarketDoc>(
  {
    id: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    districtId: { type: String, required: true, index: true },
    coordinates: {
      type: { type: String, enum: ["Point"], default: "Point", required: true },
      coordinates: { type: [Number], required: true },
    },
    transportRatePerKmPerMT: { type: Number, default: 180 },
    active: { type: Boolean, default: true },
    source: { type: String, default: "demo" },
  },
  { timestamps: true }
);

export const Market: Model<IMarketDoc> =
  mongoose.models.Market || mongoose.model<IMarketDoc>("Market", MarketSchema);

export interface IMarketPriceDoc extends Document {
  marketId: string;
  cropId: string;
  date: Date;
  farmgate: number;
  wholesale: number;
  retail: number;
  priceChangeDailyPct: number;
  trend: "Up" | "Down" | "Stable";
  volumeTradedMT: number;
  priceType?: "wholesale" | "retail" | "farmgate" | "model_estimate";
  priceLKRPerKg?: number | null;
  unit?: string;
  source: string;
  sourceId?: string;
  sourceUrl?: string;
  retrievedAt?: Date;
  asOf: Date;
  licenseNote?: string;
  parserVersion?: string;
  rawDocumentSha256?: string;
  verified?: boolean;
  isEstimate?: boolean;
}

const MarketPriceSchema = new Schema<IMarketPriceDoc>(
  {
    marketId: { type: String, required: true },
    cropId: { type: String, required: true },
    date: { type: Date, required: true },
    farmgate: { type: Number, required: true },
    wholesale: { type: Number, required: true },
    retail: { type: Number, required: true },
    priceChangeDailyPct: { type: Number, default: 0 },
    trend: { type: String, enum: ["Up", "Down", "Stable"], default: "Stable" },
    volumeTradedMT: { type: Number, default: 0 },
    priceType: {
      type: String,
      enum: ["wholesale", "retail", "farmgate", "model_estimate"],
      default: "wholesale",
    },
    priceLKRPerKg: { type: Number, default: null },
    unit: { type: String, default: "Rs/kg" },
    source: { type: String, required: true, default: "demo" },
    sourceId: { type: String, index: true },
    sourceUrl: { type: String },
    retrievedAt: { type: Date },
    asOf: { type: Date, required: true },
    licenseNote: { type: String },
    parserVersion: { type: String },
    rawDocumentSha256: { type: String },
    verified: { type: Boolean, default: true },
    isEstimate: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

MarketPriceSchema.index({ cropId: 1, marketId: 1, date: 1, isEstimate: 1 }, { unique: true });

export const MarketPrice: Model<IMarketPriceDoc> =
  mongoose.models.MarketPrice ||
  mongoose.model<IMarketPriceDoc>("MarketPrice", MarketPriceSchema);

export interface IDistrictDoc extends Document {
  id: string;
  name: string;
  sinhalaName: string;
  tamilName: string;
  province: string;
  agroZones: string[];
  climateZone: "Wet Zone" | "Intermediate Zone" | "Dry Zone";
  primarySoilTypes: string[];
  elevationMeters: number;
  avgRainfallMahaMm: number;
  avgRainfallYalaMm: number;
  avgTempCelsius: number;
  coordinates: { lat: number; lng: number };
  dsDivisions: string[];
  majorCrops: string[];
  source: string;
  active: boolean;
}

const DistrictSchema = new Schema<IDistrictDoc>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    sinhalaName: { type: String, required: true },
    tamilName: { type: String, required: true },
    province: { type: String, required: true },
    agroZones: { type: [String], default: [] },
    climateZone: { type: String, enum: ["Wet Zone", "Intermediate Zone", "Dry Zone"], required: true },
    primarySoilTypes: { type: [String], default: [] },
    elevationMeters: { type: Number, required: true },
    avgRainfallMahaMm: { type: Number, required: true },
    avgRainfallYalaMm: { type: Number, required: true },
    avgTempCelsius: { type: Number, required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    dsDivisions: { type: [String], default: [] },
    majorCrops: { type: [String], default: [] },
    source: { type: String, default: "demo" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const District: Model<IDistrictDoc> =
  mongoose.models.District || mongoose.model<IDistrictDoc>("District", DistrictSchema);

export interface ICropDoc extends Document {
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
  image?: string;
  source: string;
  active: boolean;
}

const CropSchema = new Schema<ICropDoc>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    sinhalaName: { type: String, required: true },
    tamilName: { type: String, required: true },
    category: { type: String, required: true },
    suitableAgroZones: { type: [String], default: [] },
    climateZones: { type: [String], default: [] },
    suitableSoilTypes: { type: [String], default: [] },
    soilPhRange: { min: Number, max: Number },
    elevationRangeM: { min: Number, max: Number },
    optimumTempC: { min: Number, max: Number },
    waterRequirement: { type: String, enum: ["Low", "Medium", "High", "Flooded"], required: true },
    suitableSeasons: { type: [String], default: [] },
    durationDays: { min: Number, max: Number },
    avgYieldPerAcreKg: { type: Number, required: true },
    substitutesOnOversupply: { type: [String], default: [] },
    departmentOfAgriGuide: { type: String, default: "" },
    baselineDemandMT: { type: Number, default: 12000 },
    baselineSupplyMT: { type: Number, default: 11500 },
    baselineSource: { type: String, default: "demo" },
    baselineAsOf: { type: Date, default: () => new Date("2026-11-01T00:00:00Z") },
    image: { type: String },
    source: { type: String, default: "demo" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Crop: Model<ICropDoc> =
  mongoose.models.Crop || mongoose.model<ICropDoc>("Crop", CropSchema);

export interface IWeatherCacheDoc extends Document {
  districtId: string;
  fetchedAt: Date;
  payload: Record<string, unknown>;
}

const WeatherCacheSchema = new Schema<IWeatherCacheDoc>(
  {
    districtId: { type: String, required: true, unique: true },
    fetchedAt: { type: Date, required: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const WeatherCache: Model<IWeatherCacheDoc> =
  mongoose.models.WeatherCache ||
  mongoose.model<IWeatherCacheDoc>("WeatherCache", WeatherCacheSchema);

export interface IAuditLogDoc extends Document {
  actorId: Types.ObjectId;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  at: Date;
}

const AuditLogSchema = new Schema<IAuditLogDoc>({
  actorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: String, required: true },
  metadata: { type: Schema.Types.Mixed },
  at: { type: Date, default: Date.now, index: true },
});

export const AuditLog: Model<IAuditLogDoc> =
  mongoose.models.AuditLog || mongoose.model<IAuditLogDoc>("AuditLog", AuditLogSchema);
