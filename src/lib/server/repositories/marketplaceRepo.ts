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
    status?: string;
    ownerId?: string;
  }): Promise<IHarvestListingDoc[]> {
    await connectDB();
    const query: Record<string, unknown> = {};
    if (filter?.cropId) query.cropId = filter.cropId;
    if (filter?.districtId) query.districtId = filter.districtId;
    if (filter?.status) query.status = filter.status;
    if (filter?.ownerId && Types.ObjectId.isValid(filter.ownerId)) {
      query.ownerId = new Types.ObjectId(filter.ownerId);
    }
    return HarvestListing.find(query).sort({ expectedDate: 1, createdAt: -1 });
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

  async createBuyerRequirement(
    data: Partial<IBuyerRequirementDoc> & { buyerId: Types.ObjectId }
  ): Promise<IBuyerRequirementDoc> {
    await connectDB();
    return BuyerRequirement.create(data);
  },

  async listOffersForUser(userId: string): Promise<IOfferDoc[]> {
    await connectDB();
    if (!Types.ObjectId.isValid(userId)) return [];
    const uid = new Types.ObjectId(userId);
    return Offer.find({ $or: [{ fromUserId: uid }, { toUserId: uid }] }).sort({
      createdAt: -1,
    });
  },

  async createOffer(data: Partial<IOfferDoc>): Promise<IOfferDoc> {
    await connectDB();
    return Offer.create(data);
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
