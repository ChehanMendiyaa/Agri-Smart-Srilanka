import "server-only";
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IHarvestListingDoc extends Document {
  seedKey?: string;
  cultivationId: Types.ObjectId;
  farmId?: Types.ObjectId;
  ownerId: Types.ObjectId;
  cropId: string;
  districtId: string;
  quantityKg: number;
  remainingKg: number;
  expectedDate: Date;
  askingPricePerKg: number;
  grade: string;
  status: "Available" | "Under Negotiation" | "Sold Out" | "Withdrawn";
  photo?: string;
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const HarvestListingSchema = new Schema<IHarvestListingDoc>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    cultivationId: { type: Schema.Types.ObjectId, ref: "Cultivation", required: true, index: true },
    farmId: { type: Schema.Types.ObjectId, ref: "Farm" },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cropId: { type: String, required: true, index: true },
    districtId: { type: String, required: true, index: true },
    quantityKg: { type: Number, required: true },
    remainingKg: { type: Number, required: true },
    expectedDate: { type: Date, required: true },
    askingPricePerKg: { type: Number, required: true },
    grade: { type: String, required: true },
    status: {
      type: String,
      enum: ["Available", "Under Negotiation", "Sold Out", "Withdrawn"],
      default: "Available",
    },
    photo: { type: String },
    source: { type: String, default: "user" },
  },
  { timestamps: true }
);

export const HarvestListing: Model<IHarvestListingDoc> =
  mongoose.models.HarvestListing ||
  mongoose.model<IHarvestListingDoc>("HarvestListing", HarvestListingSchema);

export interface IBuyerRequirementDoc extends Document {
  seedKey?: string;
  buyerId: Types.ObjectId;
  cropId: string;
  targetQuantityKg: number;
  fulfilledKg: number;
  deadline: Date;
  preferredDistricts: string[];
  maxPricePerKg: number;
  quality: string;
  status: "Active Seeking" | "Partially Fulfilled" | "Closed";
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const BuyerRequirementSchema = new Schema<IBuyerRequirementDoc>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cropId: { type: String, required: true, index: true },
    targetQuantityKg: { type: Number, required: true },
    fulfilledKg: { type: Number, default: 0 },
    deadline: { type: Date, required: true },
    preferredDistricts: { type: [String], default: [] },
    maxPricePerKg: { type: Number, required: true },
    quality: { type: String, required: true },
    status: {
      type: String,
      enum: ["Active Seeking", "Partially Fulfilled", "Closed"],
      default: "Active Seeking",
    },
    source: { type: String, default: "user" },
  },
  { timestamps: true }
);

export const BuyerRequirement: Model<IBuyerRequirementDoc> =
  mongoose.models.BuyerRequirement ||
  mongoose.model<IBuyerRequirementDoc>("BuyerRequirement", BuyerRequirementSchema);

export interface IOfferDoc extends Document {
  listingId?: Types.ObjectId;
  requirementId?: Types.ObjectId;
  fromUserId: Types.ObjectId;
  toUserId: Types.ObjectId;
  cropId: string;
  quantityKg: number;
  pricePerKg: number;
  message?: string;
  status: "pending" | "accepted" | "rejected" | "withdrawn";
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const OfferSchema = new Schema<IOfferDoc>(
  {
    listingId: { type: Schema.Types.ObjectId, ref: "HarvestListing", index: true },
    requirementId: { type: Schema.Types.ObjectId, ref: "BuyerRequirement", index: true },
    fromUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    toUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cropId: { type: String, required: true },
    quantityKg: { type: Number, required: true },
    pricePerKg: { type: Number, required: true },
    message: { type: String },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "withdrawn"],
      default: "pending",
    },
    source: { type: String, default: "user" },
  },
  { timestamps: true }
);

export const Offer: Model<IOfferDoc> =
  mongoose.models.Offer || mongoose.model<IOfferDoc>("Offer", OfferSchema);

export interface IOrderDoc extends Document {
  seedKey?: string;
  offerId?: Types.ObjectId;
  listingId?: Types.ObjectId;
  requirementId?: Types.ObjectId;
  buyerId: Types.ObjectId;
  farmerId: Types.ObjectId;
  cropId: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryDate: Date;
  grade?: string;
  status: "Confirmed" | "In Transit" | "Delivered" | "Cancelled";
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrderDoc>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    offerId: { type: Schema.Types.ObjectId, ref: "Offer" },
    listingId: { type: Schema.Types.ObjectId, ref: "HarvestListing" },
    requirementId: { type: Schema.Types.ObjectId, ref: "BuyerRequirement" },
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    farmerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cropId: { type: String, required: true, index: true },
    quantityKg: { type: Number, required: true },
    pricePerKg: { type: Number, required: true },
    deliveryDate: { type: Date, required: true },
    grade: { type: String },
    status: {
      type: String,
      enum: ["Confirmed", "In Transit", "Delivered", "Cancelled"],
      default: "Confirmed",
    },
    source: { type: String, default: "user" },
  },
  { timestamps: true }
);

export const Order: Model<IOrderDoc> =
  mongoose.models.Order || mongoose.model<IOrderDoc>("Order", OrderSchema);
