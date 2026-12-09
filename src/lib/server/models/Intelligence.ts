import "server-only";
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IDiseaseReportDoc extends Document {
  seedKey?: string;
  userId: Types.ObjectId;
  farmId?: Types.ObjectId;
  districtId: string;
  cropId: string;
  predictedCrop?: string;
  diseaseName: string;
  pathogenType: string;
  screeningScore?: number;
  /** @deprecated Use screeningScore. Retained for existing records and clients. */
  confidence?: number;
  source: "ai" | "kb";
  modelName?: string;
  predictedClass?: string;
  healthStatus?: "healthy" | "diseased" | "uncertain";
  screeningScoreType?: "provisional_operational_score";
  /** @deprecated Use screeningScoreType. */
  confidenceType?: "uncalibrated_model_score";
  topPredictions?: Array<{ className: string; screeningScore?: number; /** @deprecated */ confidence?: number }>;
  modelVersion?: string;
  expertOutcome?: "confirmed" | "rejected" | "inconclusive";
  expertVerifiedBy?: Types.ObjectId;
  expertVerifiedAt?: Date;
  knowledgeEntryId?: string;
  farmerConfirmed: boolean;
  imageRef?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DiseaseReportSchema = new Schema<IDiseaseReportDoc>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    farmId: { type: Schema.Types.ObjectId, ref: "Farm" },
    districtId: { type: String, required: true },
    cropId: { type: String, required: true },
    predictedCrop: { type: String },
    diseaseName: { type: String, required: true },
    pathogenType: { type: String, required: true },
    screeningScore: { type: Number, min: 0, max: 100 },
    confidence: { type: Number, min: 0, max: 100 },
    source: { type: String, enum: ["ai", "kb"], required: true },
    modelName: { type: String },
    predictedClass: { type: String },
    healthStatus: { type: String, enum: ["healthy", "diseased", "uncertain"] },
    screeningScoreType: { type: String, enum: ["provisional_operational_score"] },
    confidenceType: { type: String, enum: ["uncalibrated_model_score"] },
    topPredictions: {
      type: [{ className: { type: String, required: true }, screeningScore: { type: Number }, confidence: { type: Number } }],
      default: undefined,
    },
    modelVersion: { type: String },
    expertOutcome: { type: String, enum: ["confirmed", "rejected", "inconclusive"] },
    expertVerifiedBy: { type: Schema.Types.ObjectId, ref: "User" },
    expertVerifiedAt: { type: Date },
    knowledgeEntryId: { type: String },
    farmerConfirmed: { type: Boolean, default: false, index: true },
    imageRef: { type: String },
  },
  { timestamps: true }
);

DiseaseReportSchema.index({ districtId: 1, createdAt: -1 });

export const DiseaseReport: Model<IDiseaseReportDoc> =
  mongoose.models.DiseaseReport ||
  mongoose.model<IDiseaseReportDoc>("DiseaseReport", DiseaseReportSchema);

export interface IDiseaseKnowledgeDoc extends Document {
  id: string;
  cropId: string;
  cropName: string;
  cropNameTamil?: string;
  diseaseName: string;
  sinhalaName: string;
  tamilName: string | null;
  pathogenType: string;
  confidenceScore: number | null;
  symptoms: string[];
  symptomsSinhala: string[];
  symptomsTamil: string[];
  causesAndFavoredConditions: string;
  preventionMethods: string[];
  verifiedTreatments: string[];
  preventionMethodsSinhala?: string[];
  preventionMethodsTamil?: string[];
  verifiedTreatmentsSinhala?: string[];
  verifiedTreatmentsTamil?: string[];
  urgencyLevel: string | null;
  officerContactAdvice: string;
  sampleImage?: string;
  source: string | null;
  sourceUrl: string;
  retrievedAt: Date;
  asOfDate: Date;
  verified: boolean;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
}

const DiseaseKnowledgeSchema = new Schema<IDiseaseKnowledgeDoc>(
  {
    id: { type: String, required: true, unique: true },
    cropId: { type: String, required: true, index: true },
    cropName: { type: String, required: true },
    cropNameTamil: { type: String },
    diseaseName: { type: String, required: true },
    sinhalaName: { type: String, required: true },
    tamilName: { type: String, default: null },
    pathogenType: { type: String, required: true },
    confidenceScore: { type: Number, default: null },
    symptoms: { type: [String], default: [] },
    symptomsSinhala: { type: [String], default: [] },
    symptomsTamil: { type: [String], default: [] },
    causesAndFavoredConditions: { type: String, default: "" },
    preventionMethods: { type: [String], default: [] },
    verifiedTreatments: { type: [String], default: [] },
    preventionMethodsSinhala: { type: [String], default: [] },
    preventionMethodsTamil: { type: [String], default: [] },
    verifiedTreatmentsSinhala: { type: [String], default: [] },
    verifiedTreatmentsTamil: { type: [String], default: [] },
    urgencyLevel: { type: String, default: null },
    officerContactAdvice: { type: String, default: "" },
    sampleImage: { type: String },
    source: { type: String, default: null },
    sourceUrl: { type: String, required: true },
    retrievedAt: { type: Date, required: true },
    asOfDate: { type: Date, required: true },
    verified: { type: Boolean, default: false, required: true },
    verifiedBy: { type: Schema.Types.ObjectId, ref: "User" },
    verifiedAt: { type: Date },
  },
  { timestamps: true }
);

export const DiseaseKnowledge: Model<IDiseaseKnowledgeDoc> =
  mongoose.models.DiseaseKnowledge ||
  mongoose.model<IDiseaseKnowledgeDoc>("DiseaseKnowledge", DiseaseKnowledgeSchema);

export interface INotificationDoc extends Document {
  seedKey?: string;
  audience: {
    userId?: Types.ObjectId;
    role?: "farmer" | "government" | "buyer" | "admin" | "all";
    districtIds?: string[];
  };
  type: "weather" | "oversupply" | "disease" | "marketplace" | "directive" | "system";
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  body: string;
  link?: string;
  readBy: Types.ObjectId[];
  deletedBy: Types.ObjectId[];
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotificationDoc>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    audience: {
      userId: { type: Schema.Types.ObjectId, ref: "User" },
      role: { type: String, enum: ["farmer", "government", "buyer", "admin", "all"] },
      districtIds: { type: [String], default: [] },
    },
    type: {
      type: String,
      enum: ["weather", "oversupply", "disease", "marketplace", "directive", "system"],
      required: true,
    },
    severity: { type: String, enum: ["INFO", "WARNING", "CRITICAL"], default: "INFO" },
    title: { type: String, required: true },
    body: { type: String, required: true },
    link: { type: String },
    readBy: { type: [Schema.Types.ObjectId], default: [] },
    deletedBy: { type: [Schema.Types.ObjectId], default: [] },
    source: { type: String, default: "system" },
  },
  { timestamps: true }
);

NotificationSchema.index({ "audience.userId": 1, createdAt: -1 });

export const Notification: Model<INotificationDoc> =
  mongoose.models.Notification ||
  mongoose.model<INotificationDoc>("Notification", NotificationSchema);

export interface IDirectiveDoc extends Document {
  seedKey?: string;
  authorId: Types.ObjectId;
  title: string;
  body: string;
  targetDistricts: string[];
  targetRoles: string[];
  validUntil: Date;
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const DirectiveSchema = new Schema<IDirectiveDoc>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    targetDistricts: { type: [String], default: [] },
    targetRoles: { type: [String], default: ["farmer"] },
    validUntil: { type: Date, required: true },
    source: { type: String, default: "user" },
  },
  { timestamps: true }
);

export const Directive: Model<IDirectiveDoc> =
  mongoose.models.Directive || mongoose.model<IDirectiveDoc>("Directive", DirectiveSchema);
