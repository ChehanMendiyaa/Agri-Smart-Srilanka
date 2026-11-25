import "server-only";
import { Types } from "mongoose";
import { connectDB } from "../db";
import { Farm, Cultivation, type IFarmDoc, type ICultivationDoc } from "../models";

export const farmRepo = {
  async listAll(filter?: { districtId?: string }): Promise<IFarmDoc[]> {
    await connectDB();
    const query: Record<string, unknown> = {};
    if (filter?.districtId) query.districtId = filter.districtId;
    return Farm.find(query).sort({ createdAt: -1 });
  },

  async listByOwner(ownerId: string): Promise<IFarmDoc[]> {
    await connectDB();
    if (!Types.ObjectId.isValid(ownerId)) return [];
    return Farm.find({ ownerId: new Types.ObjectId(ownerId) }).sort({ createdAt: -1 });
  },

  async getById(id: string): Promise<IFarmDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return Farm.findById(id);
  },

  async create(data: Omit<Partial<IFarmDoc>, "_id"> & { ownerId: Types.ObjectId }): Promise<IFarmDoc> {
    await connectDB();
    return Farm.create(data);
  },

  async updateOwned(
    id: string,
    ownerId: string,
    updates: Partial<IFarmDoc>
  ): Promise<IFarmDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id) || !Types.ObjectId.isValid(ownerId)) return null;
    return Farm.findOneAndUpdate(
      { _id: new Types.ObjectId(id), ownerId: new Types.ObjectId(ownerId) },
      { $set: updates },
      { new: true }
    );
  },
};

export const cultivationRepo = {
  async listAll(filter?: { cropId?: string }): Promise<ICultivationDoc[]> {
    await connectDB();
    const query: Record<string, unknown> = {};
    if (filter?.cropId) query.cropId = filter.cropId;
    return Cultivation.find(query).sort({ expectedHarvestDate: 1 });
  },

  async listByOwner(ownerId: string): Promise<ICultivationDoc[]> {
    await connectDB();
    if (!Types.ObjectId.isValid(ownerId)) return [];
    return Cultivation.find({ ownerId: new Types.ObjectId(ownerId) }).sort({
      expectedHarvestDate: 1,
    });
  },

  async listByFarm(farmId: string): Promise<ICultivationDoc[]> {
    await connectDB();
    if (!Types.ObjectId.isValid(farmId)) return [];
    return Cultivation.find({ farmId: new Types.ObjectId(farmId) }).sort({
      expectedHarvestDate: 1,
    });
  },

  async getById(id: string): Promise<ICultivationDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return Cultivation.findById(id);
  },

  async create(
    data: Omit<Partial<ICultivationDoc>, "_id"> & {
      farmId: Types.ObjectId;
      ownerId: Types.ObjectId;
    }
  ): Promise<ICultivationDoc> {
    await connectDB();
    return Cultivation.create(data);
  },

  async updateOwned(
    id: string,
    ownerId: string,
    updates: Partial<ICultivationDoc>
  ): Promise<ICultivationDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id) || !Types.ObjectId.isValid(ownerId)) return null;
    return Cultivation.findOneAndUpdate(
      { _id: new Types.ObjectId(id), ownerId: new Types.ObjectId(ownerId) },
      { $set: updates },
      { new: true }
    );
  },

  async removeOwned(id: string, ownerId: string): Promise<boolean> {
    await connectDB();
    if (!Types.ObjectId.isValid(id) || !Types.ObjectId.isValid(ownerId)) return false;
    const res = await Cultivation.deleteOne({
      _id: new Types.ObjectId(id),
      ownerId: new Types.ObjectId(ownerId),
    });
    return res.deletedCount > 0;
  },

  async aggregateRegisteredSupplyByCrop(): Promise<
    { cropId: string; totalExpectedKg: number; totalContractedKg: number; totalAcres: number }[]
  > {
    await connectDB();
    return Cultivation.aggregate([
      { $match: { status: { $ne: "Harvested" } } },
      {
        $group: {
          _id: "$cropId",
          totalExpectedKg: { $sum: "$expectedYieldKg" },
          totalContractedKg: { $sum: "$contractedKg" },
          totalAcres: { $sum: "$acres" },
        },
      },
      {
        $project: {
          _id: 0,
          cropId: "$_id",
          totalExpectedKg: 1,
          totalContractedKg: 1,
          totalAcres: 1,
        },
      },
    ]);
  },
};
