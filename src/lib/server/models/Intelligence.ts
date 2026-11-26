import "server-only";
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IDiseaseReportDoc extends Document {
  seedKey?: string;
  userId: Types.ObjectId;
  farmId?: Types.ObjectId;
  districtId: string;
  cropId: string;
  diseaseName: string;
  pathogenType: string;
  confidence: number;
  source: "ai" | "kb";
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
    diseaseName: { type: String, required: true },
    pathogenType: { type: String, required: true },
    confidence: { type: Number, required: true },
    source: { type: String, enum: ["ai", "kb"], required: true },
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
  diseaseName: string;
  sinhalaName: string;
  tamilName: string;
  pathogenType: string;
  confidenceScore: number;
  symptoms: string[];
  symptomsSinhala: string[];
  symptomsTamil: string[];
  causesAndFavoredConditions: string;
  preventionMethods: string[];
  verifiedTreatments: string[];
  urgencyLevel: string;
  officerContactAdvice: string;
  sampleImage?: string;
  source: string;
}

const DiseaseKnowledgeSchema = new Schema<IDiseaseKnowledgeDoc>(
  {
    id: { type: String, required: true, unique: true },
    cropId: { type: String, required: true, index: true },
    cropName: { type: String, required: true },
    diseaseName: { type: String, required: true },
    sinhalaName: { type: String, required: true },
    tamilName: { type: String, required: true },
    pathogenType: { type: String, required: true },
    confidenceScore: { type: Number, required: true },
    symptoms: { type: [String], default: [] },
    symptomsSinhala: { type: [String], default: [] },
    symptomsTamil: { type: [String], default: [] },
    causesAndFavoredConditions: { type: String, default: "" },
    preventionMethods: { type: [String], default: [] },
    verifiedTreatments: { type: [String], default: [] },
    urgencyLevel: { type: String, default: "Moderate" },
    officerContactAdvice: { type: String, default: "" },
    sampleImage: { type: String },
    source: { type: String, default: "demo" },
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
