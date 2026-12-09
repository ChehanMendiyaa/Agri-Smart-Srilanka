import "server-only";
import { Types } from "mongoose";
import { connectDB } from "../db";
import {
  DiseaseReport,
  DiseaseKnowledge,
  Notification,
  Directive,
  type IDiseaseReportDoc,
  type IDiseaseKnowledgeDoc,
  type INotificationDoc,
  type IDirectiveDoc,
} from "../models";

export const intelligenceRepo = {
  async createDiseaseReport(
    data: Partial<IDiseaseReportDoc> & { userId: Types.ObjectId }
  ): Promise<IDiseaseReportDoc> {
    await connectDB();
    return DiseaseReport.create(data);
  },

  async listDiseaseReports(filter?: {
    districtId?: string;
    since?: Date;
    confirmedOnly?: boolean;
  }): Promise<IDiseaseReportDoc[]> {
    await connectDB();
    const query: Record<string, unknown> = {};
    if (filter?.districtId) query.districtId = filter.districtId;
    if (filter?.since) query.createdAt = { $gte: filter.since };
    if (filter?.confirmedOnly) query.farmerConfirmed = { $ne: false };
    return DiseaseReport.find(query).sort({ createdAt: -1 });
  },

  async confirmDiseaseReport(reportId: string, userId: string): Promise<IDiseaseReportDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(reportId) || !Types.ObjectId.isValid(userId)) return null;
    return DiseaseReport.findOneAndUpdate(
      { _id: new Types.ObjectId(reportId), userId: new Types.ObjectId(userId) },
      { $set: { farmerConfirmed: true } },
      { new: true }
    );
  },

  async verifyDiseaseReport(reportId: string, userId: string, outcome: "confirmed" | "rejected" | "inconclusive"): Promise<IDiseaseReportDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(reportId) || !Types.ObjectId.isValid(userId)) return null;
    return DiseaseReport.findOneAndUpdate(
      { _id: new Types.ObjectId(reportId), expertVerifiedAt: { $exists: false } },
      { $set: { expertOutcome: outcome, expertVerifiedBy: new Types.ObjectId(userId), expertVerifiedAt: new Date() } },
      { new: true, runValidators: true }
    );
  },

  async findConfirmedDiseaseReportForUser(
    reportId: string,
    userId: string
  ): Promise<IDiseaseReportDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(reportId) || !Types.ObjectId.isValid(userId)) return null;
    return DiseaseReport.findOne({
      _id: new Types.ObjectId(reportId),
      userId: new Types.ObjectId(userId),
      farmerConfirmed: true,
    });
  },

  async listDiseaseKnowledge(): Promise<IDiseaseKnowledgeDoc[]> {
    await connectDB();
    return DiseaseKnowledge.find().sort({ id: 1 });
  },

  async createDiseaseKnowledge(
    data: Omit<Partial<IDiseaseKnowledgeDoc>, "id"> & { id: string }
  ): Promise<IDiseaseKnowledgeDoc> {
    await connectDB();
    return DiseaseKnowledge.create(data);
  },

  async updateDiseaseKnowledge(
    id: string,
    data: Partial<IDiseaseKnowledgeDoc>
  ): Promise<IDiseaseKnowledgeDoc | null> {
    await connectDB();
    return DiseaseKnowledge.findOneAndUpdate(
      { id },
      { $set: data },
      { new: true, runValidators: true }
    );
  },

  async findDiseaseKnowledge(queryOrCropId: string): Promise<IDiseaseKnowledgeDoc | null> {
    await connectDB();
    const escaped = queryOrCropId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    return DiseaseKnowledge.findOne({
      $or: [
        { id: queryOrCropId.toLowerCase() },
        { cropId: queryOrCropId.toLowerCase() },
        { cropName: regex },
        { diseaseName: regex },
      ],
    });
  },

  async createNotification(data: Partial<INotificationDoc>): Promise<INotificationDoc> {
    await connectDB();
    if (data.seedKey) {
      try {
        const notification = await Notification.findOneAndUpdate(
          { seedKey: data.seedKey },
          { $setOnInsert: data },
          { upsert: true, new: true }
        );
        if (notification) return notification;
      } catch (error) {
        if (!(error && typeof error === "object" && "code" in error && error.code === 11000)) {
          throw error;
        }
      }
      const existing = await Notification.findOne({ seedKey: data.seedKey });
      if (existing) return existing;
    }
    return Notification.create(data);
  },

  async listNotificationsForUser(params: {
    userId: string;
    role: string;
    district?: string;
    type?: string;
  }): Promise<INotificationDoc[]> {
    await connectDB();
    if (!Types.ObjectId.isValid(params.userId)) return [];
    const uid = new Types.ObjectId(params.userId);

    const audienceOr: Record<string, unknown>[] = [
      { "audience.userId": uid },
      { "audience.role": "all" },
      { "audience.role": params.role, "audience.districtIds": { $size: 0 } },
    ];
    if (params.district) {
      const slug = params.district.toLowerCase().trim().replace(/\s+/g, "-");
      audienceOr.push({
        "audience.role": params.role,
        "audience.districtIds": { $in: [params.district, slug] },
      });
      audienceOr.push({
        "audience.role": { $exists: false },
        "audience.districtIds": { $in: [params.district, slug] },
      });
    }

    const query: Record<string, unknown> = {
      $or: audienceOr,
      deletedBy: { $ne: uid },
    };
    if (params.type && params.type !== "all") query.type = params.type;

    return Notification.find(query).sort({ createdAt: -1 }).limit(100);
  },

  async markNotificationRead(
    userId: string,
    notificationId: string,
    read: boolean
  ): Promise<boolean> {
    await connectDB();
    if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(notificationId)) return false;
    const uid = new Types.ObjectId(userId);
    const update = read ? { $addToSet: { readBy: uid } } : { $pull: { readBy: uid } };
    const res = await Notification.updateOne({ _id: new Types.ObjectId(notificationId) }, update);
    return res.matchedCount > 0;
  },

  async markAllNotificationsRead(params: {
    userId: string;
    role: string;
    district?: string;
  }): Promise<number> {
    await connectDB();
    if (!Types.ObjectId.isValid(params.userId)) return 0;
    const uid = new Types.ObjectId(params.userId);
    const items = await this.listNotificationsForUser(params);
    const ids = items.map((n) => n._id);
    if (ids.length === 0) return 0;
    const res = await Notification.updateMany(
      { _id: { $in: ids } },
      { $addToSet: { readBy: uid } }
    );
    return res.modifiedCount;
  },

  async softDeleteNotification(userId: string, notificationId: string): Promise<boolean> {
    await connectDB();
    if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(notificationId)) return false;
    const uid = new Types.ObjectId(userId);
    const res = await Notification.updateOne(
      { _id: new Types.ObjectId(notificationId) },
      { $addToSet: { deletedBy: uid } }
    );
    return res.matchedCount > 0;
  },

  async createDirective(
    data: Partial<IDirectiveDoc> & { authorId: Types.ObjectId }
  ): Promise<IDirectiveDoc> {
    await connectDB();
    return Directive.create(data);
  },

  async listDirectives(): Promise<IDirectiveDoc[]> {
    await connectDB();
    return Directive.find().sort({ createdAt: -1 });
  },
};
