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
  }): Promise<IDiseaseReportDoc[]> {
    await connectDB();
    const query: Record<string, unknown> = {};
    if (filter?.districtId) query.districtId = filter.districtId;
    if (filter?.since) query.createdAt = { $gte: filter.since };
    return DiseaseReport.find(query).sort({ createdAt: -1 });
  },

  async listDiseaseKnowledge(): Promise<IDiseaseKnowledgeDoc[]> {
    await connectDB();
    return DiseaseKnowledge.find().sort({ id: 1 });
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
      audienceOr.push({
        "audience.role": params.role,
        "audience.districtIds": params.district,
      });
      audienceOr.push({
        "audience.role": { $exists: false },
        "audience.districtIds": params.district,
      });
    }

    const query: Record<string, unknown> = {
      $or: audienceOr,
      deletedBy: { $ne: uid },
    };
    if (params.type) query.type = params.type;

    return Notification.find(query).sort({ createdAt: -1 }).limit(100);
  },

  async listDirectives(): Promise<IDirectiveDoc[]> {
    await connectDB();
    return Directive.find().sort({ createdAt: -1 });
  },
};
