import "server-only";
import mongoose, { Document, Model, Schema } from "mongoose";

export type WebhookDeliveryStatus =
  | "pending"
  | "processing"
  | "delivered"
  | "not_configured"
  | "failed";

export interface IWebhookDeliveryDoc extends Document {
  eventId: string;
  workflow: string;
  payload: Record<string, unknown>;
  status: WebhookDeliveryStatus;
  attempts: number;
  nextAttemptAt: Date;
  lockedUntil?: Date | null;
  lastAttemptAt?: Date | null;
  deliveredAt?: Date | null;
  lastStatusCode?: number | null;
  lastError?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const WebhookDeliverySchema = new Schema<IWebhookDeliveryDoc>(
  {
    eventId: { type: String, required: true, unique: true, maxlength: 200 },
    workflow: { type: String, required: true, maxlength: 80 },
    payload: { type: Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ["pending", "processing", "delivered", "not_configured", "failed"],
      default: "pending",
      index: true,
    },
    attempts: { type: Number, default: 0, min: 0 },
    nextAttemptAt: { type: Date, default: Date.now, index: true },
    lockedUntil: { type: Date, default: null },
    lastAttemptAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    lastStatusCode: { type: Number, default: null },
    lastError: { type: String, default: null, maxlength: 500 },
  },
  { timestamps: true }
);

WebhookDeliverySchema.index({ status: 1, nextAttemptAt: 1 });

export const WebhookDelivery: Model<IWebhookDeliveryDoc> =
  mongoose.models.WebhookDelivery ||
  mongoose.model<IWebhookDeliveryDoc>("WebhookDelivery", WebhookDeliverySchema);
