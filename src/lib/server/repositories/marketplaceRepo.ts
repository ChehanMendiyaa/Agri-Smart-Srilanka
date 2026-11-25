import "server-only";
import { Types } from "mongoose";
import { connectDB } from "../db";
import {
  HarvestListing,
  BuyerRequirement,
  Offer,
  Order,
  type IHarvestListingDoc,
  type IBuyerRequirementDoc,
  type IOfferDoc,
  type IOrderDoc,
} from "../models";

export const marketplaceRepo = {
  async listHarvestListings(filter?: {
    cropId?: string;
    districtId?: string;
    grade?: string;
    status?: string;
    ownerId?: string;
  }): Promise<IHarvestListingDoc[]> {
    await connectDB();
    const query: Record<string, unknown> = {};
    if (filter?.cropId) query.cropId = filter.cropId;
    if (filter?.districtId) query.districtId = filter.districtId;
    if (filter?.grade) query.grade = filter.grade;
    if (filter?.status) query.status = filter.status;
    if (filter?.ownerId && Types.ObjectId.isValid(filter.ownerId)) {
      query.ownerId = new Types.ObjectId(filter.ownerId);
    }
    return HarvestListing.find(query).sort({ expectedDate: 1, createdAt: -1 });
  },

  async getHarvestListingById(id: string): Promise<IHarvestListingDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return HarvestListing.findById(id);
  },

  async createHarvestListing(
    data: Partial<IHarvestListingDoc> & {
      cultivationId: Types.ObjectId;
      ownerId: Types.ObjectId;
    }
  ): Promise<IHarvestListingDoc> {
    await connectDB();
    return HarvestListing.create(data);
  },

  async updateHarvestListing(
    id: string,
    updates: Partial<IHarvestListingDoc>
  ): Promise<IHarvestListingDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return HarvestListing.findByIdAndUpdate(id, { $set: updates }, { new: true });
  },

  async listBuyerRequirements(filter?: {
    cropId?: string;
    district?: string;
    status?: string;
    buyerId?: string;
  }): Promise<IBuyerRequirementDoc[]> {
    await connectDB();
    const query: Record<string, unknown> = {};
    if (filter?.cropId) query.cropId = filter.cropId;
    if (filter?.district) query.preferredDistricts = filter.district;
    if (filter?.status) query.status = filter.status;
    if (filter?.buyerId && Types.ObjectId.isValid(filter.buyerId)) {
      query.buyerId = new Types.ObjectId(filter.buyerId);
    }
    return BuyerRequirement.find(query).sort({ deadline: 1, createdAt: -1 });
  },

  async getBuyerRequirementById(id: string): Promise<IBuyerRequirementDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return BuyerRequirement.findById(id);
  },

  async createBuyerRequirement(
    data: Partial<IBuyerRequirementDoc> & { buyerId: Types.ObjectId }
  ): Promise<IBuyerRequirementDoc> {
    await connectDB();
    return BuyerRequirement.create(data);
  },

  async updateBuyerRequirement(
    id: string,
    updates: Partial<IBuyerRequirementDoc>
  ): Promise<IBuyerRequirementDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return BuyerRequirement.findByIdAndUpdate(id, { $set: updates }, { new: true });
  },

  async listOffersForUser(userId: string): Promise<IOfferDoc[]> {
    await connectDB();
    if (!Types.ObjectId.isValid(userId)) return [];
    const uid = new Types.ObjectId(userId);
    return Offer.find({ $or: [{ fromUserId: uid }, { toUserId: uid }] }).sort({
      createdAt: -1,
    });
  },

  async getOfferById(id: string): Promise<IOfferDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return Offer.findById(id);
  },

  async createOffer(data: Partial<IOfferDoc>): Promise<IOfferDoc> {
    await connectDB();
    return Offer.create(data);
  },

  async updateOffer(id: string, updates: Partial<IOfferDoc>): Promise<IOfferDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return Offer.findByIdAndUpdate(id, { $set: updates }, { new: true });
  },

  async createOrder(data: Partial<IOrderDoc>): Promise<IOrderDoc> {
    await connectDB();
    return Order.create(data);
  },

  async getOrderById(id: string): Promise<IOrderDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return Order.findById(id);
  },

  async updateOrder(id: string, updates: Partial<IOrderDoc>): Promise<IOrderDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return Order.findByIdAndUpdate(id, { $set: updates }, { new: true });
  },

  async listOrdersForUser(userId: string, role: string): Promise<IOrderDoc[]> {
    await connectDB();
    if (role === "government" || role === "admin") {
      return Order.find().sort({ createdAt: -1 });
    }
    if (!Types.ObjectId.isValid(userId)) return [];
    const uid = new Types.ObjectId(userId);
    return Order.find({ $or: [{ buyerId: uid }, { farmerId: uid }] }).sort({
      createdAt: -1,
    });
  },
};
