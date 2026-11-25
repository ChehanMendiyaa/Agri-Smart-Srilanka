import "server-only";
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IFarmDoc extends Document {
  externalId?: string;
  ownerId: Types.ObjectId;
  name: string;
  districtId: string;
  dsDivision: string;
  gnDivision?: string;
  agroZone: string;
  elevationM: number;
  location: {
    type: "Point";
    coordinates: [number, number];
  };
  landSizeAcres: number;
  soilType: string;
  soilPh: number;
  waterSource: string;
  landType: string;
  healthStatus: string;
  photo?: string;
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const FarmSchema = new Schema<IFarmDoc>(
  {
    externalId: { type: String, unique: true, sparse: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    districtId: { type: String, required: true, index: true },
    dsDivision: { type: String, required: true },
    gnDivision: { type: String },
    agroZone: { type: String, required: true, index: true },
    elevationM: { type: Number, default: 0 },
    location: {
      type: { type: String, enum: ["Point"], default: "Point", required: true },
      coordinates: { type: [Number], required: true },
    },
    landSizeAcres: { type: Number, required: true },
    soilType: { type: String, required: true },
    soilPh: { type: Number, default: 6.2 },
    waterSource: { type: String, required: true },
    landType: { type: String, required: true },
    healthStatus: { type: String, default: "Good" },
    photo: { type: String },
    source: { type: String, default: "user" },
  },
  { timestamps: true }
);

FarmSchema.index({ location: "2dsphere" });

export const Farm: Model<IFarmDoc> =
  mongoose.models.Farm || mongoose.model<IFarmDoc>("Farm", FarmSchema);
