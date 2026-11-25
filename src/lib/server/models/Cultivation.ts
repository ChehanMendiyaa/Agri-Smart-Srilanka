import "server-only";
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICultivationDoc extends Document {
  seedKey?: string;
  farmId: Types.ObjectId;
  ownerId: Types.ObjectId;
  cropId: string;
  acres: number;
  plantedDate: Date;
  expectedHarvestDate: Date;
  expectedYieldKg: number;
  contractedKg: number;
  status:
    | "Planned"
    | "Vegetative"
    | "Flowering"
    | "Maturity"
    | "Harvesting"
    | "Partly Contracted"
    | "Contracted"
    | "Harvested";
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const CultivationSchema = new Schema<ICultivationDoc>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    farmId: { type: Schema.Types.ObjectId, ref: "Farm", required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cropId: { type: String, required: true },
    acres: { type: Number, required: true },
    plantedDate: { type: Date, required: true },
    expectedHarvestDate: { type: Date, required: true },
    expectedYieldKg: { type: Number, required: true },
    contractedKg: { type: Number, default: 0 },
    status: {
      type: String,
      enum: [
        "Planned",
        "Vegetative",
        "Flowering",
        "Maturity",
        "Harvesting",
        "Partly Contracted",
        "Contracted",
        "Harvested",
      ],
      default: "Vegetative",
    },
    source: { type: String, default: "user" },
  },
  { timestamps: true }
);

CultivationSchema.index({ cropId: 1, expectedHarvestDate: 1 });

export const Cultivation: Model<ICultivationDoc> =
  mongoose.models.Cultivation ||
  mongoose.model<ICultivationDoc>("Cultivation", CultivationSchema);
