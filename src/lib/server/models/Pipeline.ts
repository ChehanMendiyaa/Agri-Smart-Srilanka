import "server-only";
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDataSourceDoc extends Document {
  id: string;
  name: string;
  publisher: string;
  url: string;
  type: "price" | "weather" | "production" | "reference" | "disease";
  licenseNote: string;
  termsCheckedAt: Date;
  automationAllowed: boolean;
  ingestMode: "auto" | "manual_import";
  updateFrequency: "daily" | "weekly" | "monthly" | "seasonal" | "static";
  expectedMaxAgeDays: number;
  lastSuccessAt?: Date | null;
  lastStatus?: string;
}

const DataSourceSchema = new Schema<IDataSourceDoc>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    publisher: { type: String, required: true },
    url: { type: String, required: true },
    type: {
      type: String,
      enum: ["price", "weather", "production", "reference", "disease"],
      required: true,
    },
    licenseNote: { type: String, required: true },
    termsCheckedAt: { type: Date, required: true },
    automationAllowed: { type: Boolean, required: true, default: false },
    ingestMode: { type: String, enum: ["auto", "manual_import"], required: true },
    updateFrequency: {
      type: String,
      enum: ["daily", "weekly", "monthly", "seasonal", "static"],
      required: true,
    },
    expectedMaxAgeDays: { type: Number, required: true, default: 7 },
    lastSuccessAt: { type: Date, default: null },
    lastStatus: { type: String, default: "registered" },
  },
  { timestamps: true }
);

export const DataSource: Model<IDataSourceDoc> =
  mongoose.models.DataSource || mongoose.model<IDataSourceDoc>("DataSource", DataSourceSchema);

export interface IRawDocumentDoc extends Document {
  sourceId: string;
  url: string;
  retrievedAt: Date;
  sha256: string;
  localPath: string;
  parserVersion: string;
  status: "downloaded" | "parsed" | "failed" | "skipped";
  bytes: number;
}

const RawDocumentSchema = new Schema<IRawDocumentDoc>(
  {
    sourceId: { type: String, required: true, index: true },
    url: { type: String, required: true },
    retrievedAt: { type: Date, required: true },
    sha256: { type: String, required: true },
    localPath: { type: String, required: true },
    parserVersion: { type: String, required: true },
    status: {
      type: String,
      enum: ["downloaded", "parsed", "failed", "skipped"],
      default: "downloaded",
    },
    bytes: { type: Number, default: 0 },
  },
  { timestamps: true }
);
RawDocumentSchema.index({ sourceId: 1, sha256: 1 }, { unique: true });

export const RawDocument: Model<IRawDocumentDoc> =
  mongoose.models.RawDocument || mongoose.model<IRawDocumentDoc>("RawDocument", RawDocumentSchema);

export interface IIngestRunDoc extends Omit<Document, "errors"> {
  pipeline: string;
  sourceId: string;
  startedAt: Date;
  finishedAt?: Date | null;
  status: "running" | "success" | "partial" | "failed";
  rowsRead: number;
  rowsInserted: number;
  rowsUpdated: number;
  rowsQuarantined: number;
  errorMessages: string[];
}

const IngestRunSchema = new Schema<IIngestRunDoc>(
  {
    pipeline: { type: String, required: true, index: true },
    sourceId: { type: String, required: true, index: true },
    startedAt: { type: Date, required: true },
    finishedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["running", "success", "partial", "failed"],
      default: "running",
    },
    rowsRead: { type: Number, default: 0 },
    rowsInserted: { type: Number, default: 0 },
    rowsUpdated: { type: Number, default: 0 },
    rowsQuarantined: { type: Number, default: 0 },
    errorMessages: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const IngestRun: Model<IIngestRunDoc> =
  mongoose.models.IngestRun || mongoose.model<IIngestRunDoc>("IngestRun", IngestRunSchema);

export interface IQuarantineRowDoc extends Document {
  sourceId: string;
  sourceUrl: string;
  rawDocumentSha256?: string;
  retrievedAt: Date;
  asOfDate?: Date | null;
  parserVersion: string;
  reason: string;
  payload: Record<string, unknown>;
  reviewStatus: "pending" | "approved" | "rejected";
  reviewedBy?: string | null;
  reviewedAt?: Date | null;
}

const QuarantineRowSchema = new Schema<IQuarantineRowDoc>(
  {
    sourceId: { type: String, required: true, index: true },
    sourceUrl: { type: String, required: true },
    rawDocumentSha256: { type: String },
    retrievedAt: { type: Date, required: true },
    asOfDate: { type: Date, default: null },
    parserVersion: { type: String, required: true },
    reason: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, required: true },
    reviewStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    reviewedBy: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const QuarantineRow: Model<IQuarantineRowDoc> =
  mongoose.models.QuarantineRow ||
  mongoose.model<IQuarantineRowDoc>("QuarantineRow", QuarantineRowSchema);

export interface IMarketAliasDoc extends Document {
  alias: string;
  marketId: string;
  marketName: string;
  sourceId: string;
  verified: boolean;
}

const MarketAliasSchema = new Schema<IMarketAliasDoc>({
  alias: { type: String, required: true, unique: true, lowercase: true, trim: true },
  marketId: { type: String, required: true, index: true },
  marketName: { type: String, required: true },
  sourceId: { type: String, required: true },
  verified: { type: Boolean, default: true },
});

export const MarketAlias: Model<IMarketAliasDoc> =
  mongoose.models.MarketAlias || mongoose.model<IMarketAliasDoc>("MarketAlias", MarketAliasSchema);

export interface ICropAliasDoc extends Document {
  alias: string;
  cropId: string;
  variety?: string | null;
  unit: string;
  conversionFactorToKg?: number | null;
  sourceId: string;
  verified: boolean;
}

const CropAliasSchema = new Schema<ICropAliasDoc>({
  alias: { type: String, required: true, unique: true, lowercase: true, trim: true },
  cropId: { type: String, required: true, index: true },
  variety: { type: String, default: null },
  unit: { type: String, required: true, default: "Rs/kg" },
  conversionFactorToKg: { type: Number, default: 1 },
  sourceId: { type: String, required: true },
  verified: { type: Boolean, default: true },
});

export const CropAlias: Model<ICropAliasDoc> =
  mongoose.models.CropAlias || mongoose.model<ICropAliasDoc>("CropAlias", CropAliasSchema);

export interface IProductionStatDoc extends Document {
  cropId: string;
  districtId: string;
  year: number;
  season: "Maha" | "Yala" | "Annual";
  cultivatedExtentHa: number | null;
  harvestedExtentHa: number | null;
  productionMT: number | null;
  averageYieldKgPerHa: number | null;
  verified: boolean;
  sourceId: string;
  sourceUrl: string;
  retrievedAt: Date;
  asOfDate: Date;
}

const ProductionStatSchema = new Schema<IProductionStatDoc>(
  {
    cropId: { type: String, required: true, index: true },
    districtId: { type: String, required: true, index: true },
    year: { type: Number, required: true },
    season: { type: String, enum: ["Maha", "Yala", "Annual"], required: true },
    cultivatedExtentHa: { type: Number, default: null },
    harvestedExtentHa: { type: Number, default: null },
    productionMT: { type: Number, default: null },
    averageYieldKgPerHa: { type: Number, default: null },
    verified: { type: Boolean, default: false },
    sourceId: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    retrievedAt: { type: Date, required: true },
    asOfDate: { type: Date, required: true },
  },
  { timestamps: true }
);
ProductionStatSchema.index({ cropId: 1, districtId: 1, year: 1, season: 1 }, { unique: true });

export const ProductionStat: Model<IProductionStatDoc> =
  mongoose.models.ProductionStat ||
  mongoose.model<IProductionStatDoc>("ProductionStat", ProductionStatSchema);

export interface IDemandBaselineDoc extends Document {
  cropId: string;
  districtId: string;
  perCapitaKgPerYear: number | null;
  population: number | null;
  annualDemandMT: number | null;
  verified: boolean;
  sourceId: string;
  sourceUrl: string;
  retrievedAt: Date;
  asOfDate: Date;
}

const DemandBaselineSchema = new Schema<IDemandBaselineDoc>(
  {
    cropId: { type: String, required: true, index: true },
    districtId: { type: String, required: true, index: true },
    perCapitaKgPerYear: { type: Number, default: null },
    population: { type: Number, default: null },
    annualDemandMT: { type: Number, default: null },
    verified: { type: Boolean, default: false },
    sourceId: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    retrievedAt: { type: Date, required: true },
    asOfDate: { type: Date, required: true },
  },
  { timestamps: true }
);
DemandBaselineSchema.index({ cropId: 1, districtId: 1 }, { unique: true });

export const DemandBaseline: Model<IDemandBaselineDoc> =
  mongoose.models.DemandBaseline ||
  mongoose.model<IDemandBaselineDoc>("DemandBaseline", DemandBaselineSchema);

export interface IClimatologyDoc extends Document {
  districtId: string;
  month: number;
  meanTempC: number;
  meanHumidityPct: number;
  meanRainfallMm: number;
  rainyDaysPerMonth: number;
  yearsCovered: number;
  periodStart: string;
  periodEnd: string;
  sourceId: string;
  sourceUrl: string;
  retrievedAt: Date;
  asOfDate: Date;
}

const ClimatologySchema = new Schema<IClimatologyDoc>(
  {
    districtId: { type: String, required: true, index: true },
    month: { type: Number, required: true, min: 1, max: 12 },
    meanTempC: { type: Number, required: true },
    meanHumidityPct: { type: Number, required: true },
    meanRainfallMm: { type: Number, required: true },
    rainyDaysPerMonth: { type: Number, required: true },
    yearsCovered: { type: Number, required: true },
    periodStart: { type: String, required: true },
    periodEnd: { type: String, required: true },
    sourceId: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    retrievedAt: { type: Date, required: true },
    asOfDate: { type: Date, required: true },
  },
  { timestamps: true }
);
ClimatologySchema.index({ districtId: 1, month: 1 }, { unique: true });

export const Climatology: Model<IClimatologyDoc> =
  mongoose.models.Climatology || mongoose.model<IClimatologyDoc>("Climatology", ClimatologySchema);

export interface IForecastDoc extends Document {
  cropId: string;
  marketId: string;
  priceType: "wholesale" | "retail" | "farmgate";
  horizonUnit: "month" | "week";
  horizonStep: number;
  targetDate: string;
  method: "seasonal_naive" | "ets" | "sarima" | "gbr" | "insufficient_data";
  status: "ok" | "not_enough_data" | "fallback_baseline";
  trainStart: string;
  trainEnd: string;
  nObservations: number;
  pointForecastLKR: number | null;
  lower80: number | null;
  upper80: number | null;
  lower95: number | null;
  upper95: number | null;
  modelSmape: number | null;
  baselineSmape: number | null;
  beatsBaseline: boolean;
  parameters?: Record<string, unknown>;
  sourceId: string;
  sourceUrl: string;
  retrievedAt: Date;
  asOfDate: Date;
}

const ForecastSchema = new Schema<IForecastDoc>(
  {
    cropId: { type: String, required: true, index: true },
    marketId: { type: String, required: true, index: true },
    priceType: { type: String, enum: ["wholesale", "retail", "farmgate"], default: "wholesale" },
    horizonUnit: { type: String, enum: ["month", "week"], default: "month" },
    horizonStep: { type: Number, required: true },
    targetDate: { type: String, required: true },
    method: {
      type: String,
      enum: ["seasonal_naive", "ets", "sarima", "gbr", "insufficient_data"],
      required: true,
    },
    status: {
      type: String,
      enum: ["ok", "not_enough_data", "fallback_baseline"],
      required: true,
    },
    trainStart: { type: String, required: true },
    trainEnd: { type: String, required: true },
    nObservations: { type: Number, required: true },
    pointForecastLKR: { type: Number, default: null },
    lower80: { type: Number, default: null },
    upper80: { type: Number, default: null },
    lower95: { type: Number, default: null },
    upper95: { type: Number, default: null },
    modelSmape: { type: Number, default: null },
    baselineSmape: { type: Number, default: null },
    beatsBaseline: { type: Boolean, default: false },
    parameters: { type: Schema.Types.Mixed },
    sourceId: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    retrievedAt: { type: Date, required: true },
    asOfDate: { type: Date, required: true },
  },
  { timestamps: true }
);
ForecastSchema.index(
  { cropId: 1, marketId: 1, priceType: 1, horizonUnit: 1, horizonStep: 1 },
  { unique: true }
);

export const Forecast: Model<IForecastDoc> =
  mongoose.models.Forecast || mongoose.model<IForecastDoc>("Forecast", ForecastSchema);

export interface IDiseaseRuleDoc extends Document {
  id: string;
  cropId: string;
  cropName: string;
  diseaseName: string;
  pathogenType: string;
  growthStages: string[];
  seasons: string[];
  minTempC: number | null;
  maxTempC: number | null;
  minHumidityPct: number | null;
  minRainMm3Days: number | null;
  consecutiveHumidDays: number | null;
  citationTitle: string;
  citationUrl: string;
  citationPageOrSection: string;
  verified: boolean;
  adminOptIn: boolean;
  sourceId: string;
  retrievedAt: Date;
  asOfDate: Date;
}

const DiseaseRuleSchema = new Schema<IDiseaseRuleDoc>(
  {
    id: { type: String, required: true, unique: true },
    cropId: { type: String, required: true, index: true },
    cropName: { type: String, required: true },
    diseaseName: { type: String, required: true },
    pathogenType: { type: String, required: true },
    growthStages: { type: [String], default: [] },
    seasons: { type: [String], default: [] },
    minTempC: { type: Number, default: null },
    maxTempC: { type: Number, default: null },
    minHumidityPct: { type: Number, default: null },
    minRainMm3Days: { type: Number, default: null },
    consecutiveHumidDays: { type: Number, default: null },
    citationTitle: { type: String, required: true },
    citationUrl: { type: String, required: true },
    citationPageOrSection: { type: String, required: true },
    verified: { type: Boolean, default: false },
    adminOptIn: { type: Boolean, default: false },
    sourceId: { type: String, required: true },
    retrievedAt: { type: Date, required: true },
    asOfDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export const DiseaseRule: Model<IDiseaseRuleDoc> =
  mongoose.models.DiseaseRule || mongoose.model<IDiseaseRuleDoc>("DiseaseRule", DiseaseRuleSchema);

export interface IDiseaseRiskIndexDoc extends Document {
  districtId: string;
  cropId: string;
  diseaseRuleId: string;
  diseaseName: string;
  computedAt: Date;
  riskScore: number;
  riskLevel: "Low" | "Moderate" | "High";
  drivers: string[];
  verified: boolean;
  validationStatus: string;
  sourceId: string;
  asOfDate: Date;
}

const DiseaseRiskIndexSchema = new Schema<IDiseaseRiskIndexDoc>(
  {
    districtId: { type: String, required: true, index: true },
    cropId: { type: String, required: true, index: true },
    diseaseRuleId: { type: String, required: true },
    diseaseName: { type: String, required: true },
    computedAt: { type: Date, required: true },
    riskScore: { type: Number, required: true, min: 0, max: 100 },
    riskLevel: { type: String, enum: ["Low", "Moderate", "High"], required: true },
    drivers: { type: [String], default: [] },
    verified: { type: Boolean, default: true },
    validationStatus: { type: String, default: "rule-based, not statistically validated" },
    sourceId: { type: String, required: true },
    asOfDate: { type: Date, required: true },
  },
  { timestamps: true }
);
DiseaseRiskIndexSchema.index({ districtId: 1, diseaseRuleId: 1 }, { unique: true });

export const DiseaseRiskIndex: Model<IDiseaseRiskIndexDoc> =
  mongoose.models.DiseaseRiskIndex ||
  mongoose.model<IDiseaseRiskIndexDoc>("DiseaseRiskIndex", DiseaseRiskIndexSchema);
