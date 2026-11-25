import "server-only";
import { connectDB } from "../db";
import { WebhookDelivery, type IWebhookDeliveryDoc } from "../models";

export const webhookDeliveryRepo = {
  async enqueue(data: {
    eventId: string;
    workflow: string;
    payload: Record<string, unknown>;
  }): Promise<IWebhookDeliveryDoc> {
    await connectDB();
    return WebhookDelivery.findOneAndUpdate(
      { eventId: data.eventId },
      { $setOnInsert: { ...data, status: "pending", attempts: 0, nextAttemptAt: new Date() } },
      { upsert: true, new: true }
    );
  },

  async claimDue(now: Date, leaseUntil: Date): Promise<IWebhookDeliveryDoc | null> {
    await connectDB();
    return WebhookDelivery.findOneAndUpdate(
      {
        nextAttemptAt: { $lte: now },
        $or: [
          { status: { $in: ["pending", "not_configured"] } },
          { status: "processing", lockedUntil: { $lte: now } },
        ],
      },
      {
        $set: { status: "processing", lockedUntil: leaseUntil, lastAttemptAt: now },
        $inc: { attempts: 1 },
      },
      { sort: { nextAttemptAt: 1, createdAt: 1 }, new: true }
    );
  },

  async claimEvent(
    eventId: string,
    now: Date,
    leaseUntil: Date
  ): Promise<IWebhookDeliveryDoc | null> {
    await connectDB();
    return WebhookDelivery.findOneAndUpdate(
      {
        eventId,
        nextAttemptAt: { $lte: now },
        status: { $in: ["pending", "not_configured"] },
      },
      {
        $set: { status: "processing", lockedUntil: leaseUntil, lastAttemptAt: now },
        $inc: { attempts: 1 },
      },
      { new: true }
    );
  },

  async markNotConfigured(id: string, nextAttemptAt: Date): Promise<void> {
    await connectDB();
    await WebhookDelivery.updateOne(
      { _id: id, status: "processing" },
      {
        $set: {
          status: "not_configured",
          nextAttemptAt,
          lockedUntil: null,
          lastError: "n8n delivery is not configured.",
          lastStatusCode: null,
        },
      }
    );
  },

  async markEventNotConfigured(eventId: string, nextAttemptAt: Date): Promise<void> {
    await connectDB();
    await WebhookDelivery.updateOne(
      { eventId, status: { $in: ["pending", "not_configured"] } },
      {
        $set: {
          status: "not_configured",
          nextAttemptAt,
          lockedUntil: null,
          lastError: "n8n delivery is not configured.",
          lastStatusCode: null,
        },
      }
    );
  },

  async markDelivered(id: string, statusCode: number, deliveredAt: Date): Promise<void> {
    await connectDB();
    await WebhookDelivery.updateOne(
      { _id: id, status: "processing" },
      {
        $set: {
          status: "delivered",
          deliveredAt,
          nextAttemptAt: deliveredAt,
          lockedUntil: null,
          lastStatusCode: statusCode,
          lastError: null,
        },
      }
    );
  },

  async markFailed(params: {
    id: string;
    attempts: number;
    nextAttemptAt: Date;
    statusCode?: number;
    error: string;
  }): Promise<void> {
    await connectDB();
    await WebhookDelivery.updateOne(
      { _id: params.id, status: "processing" },
      {
        $set: {
          status: params.attempts >= 5 ? "failed" : "pending",
          nextAttemptAt: params.nextAttemptAt,
          lockedUntil: null,
          lastStatusCode: params.statusCode ?? null,
          lastError: params.error.slice(0, 500),
        },
      }
    );
  },

  async listRecent(limit = 100) {
    await connectDB();
    return WebhookDelivery.find()
      .sort({ createdAt: -1 })
      .limit(Math.min(Math.max(limit, 1), 200))
      .select("eventId workflow status attempts nextAttemptAt lastAttemptAt deliveredAt lastStatusCode lastError createdAt");
  },

  async retryFailed(eventId: string): Promise<boolean> {
    await connectDB();
    const result = await WebhookDelivery.updateOne(
      { eventId, status: "failed" },
      {
        $set: {
          status: "pending",
          attempts: 0,
          nextAttemptAt: new Date(),
          lockedUntil: null,
          lastError: null,
          lastStatusCode: null,
        },
      }
    );
    return result.modifiedCount > 0;
  },
};
