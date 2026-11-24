import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFarm extends Document {
  name: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  districtId: string;
  districtName: string;
  dsDivision: string;
  gnDivision?: string;
  agroZone: string;
  elevationMeters: number;
  location: {
    type: "Point";
    coordinates: [number, number]; // [lng, lat]
  };
  landSizeAcres: number;
  soilType: string;
  soilPh?: number;
  waterSource: string;
  landType: string;
  activeCrops: {
    cropId: string;
    cropName: string;
    acres: number;
    plantedDate: string;
    expectedHarvestDate: string;
    expectedYieldKg: number;
    status: string;
  }[];
  healthStatus: string;
  createdAt: Date;
  updatedAt: Date;
}

const FarmSchema = new Schema<IFarm>(
  {
    name: { type: String, required: true },
    farmerId: { type: String, required: true },
    farmerName: { type: String, required: true },
    farmerPhone: { type: String, required: true },
    districtId: { type: String, required: true },
    districtName: { type: String, required: true },
    dsDivision: { type: String, required: true },
    gnDivision: { type: String },
    agroZone: { type: String, required: true },
    elevationMeters: { type: Number, default: 0 },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    landSizeAcres: { type: Number, required: true },
    soilType: { type: String, required: true },
    soilPh: { type: Number, default: 6.2 },
    waterSource: { type: String, required: true },
    landType: { type: String, required: true },
    activeCrops: [
      {
        cropId: String,
        cropName: String,
        acres: Number,
        plantedDate: String,
        expectedHarvestDate: String,
        expectedYieldKg: Number,
        status: String,
      },
    ],
    healthStatus: { type: String, default: "Good" },
  },
  { timestamps: true }
);

// 2dsphere geospatial index for spatial queries
FarmSchema.index({ location: "2dsphere" });
FarmSchema.index({ districtId: 1 });
FarmSchema.index({ agroZone: 1 });

export const FarmModel: Model<IFarm> =
  mongoose.models.Farm || mongoose.model<IFarm>("Farm", FarmSchema);
