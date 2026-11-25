import "server-only";
import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type InvitedRole = "government" | "admin";

export interface IRegistrationInviteDoc extends Document {
  email: string;
  tokenHash: string;
  role: InvitedRole;
  createdBy: Types.ObjectId;
  expiresAt: Date;
  consumedAt?: Date;
  claimId?: string;
  createdAt: Date;
}

const RegistrationInviteSchema = new Schema<IRegistrationInviteDoc>(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    role: { type: String, enum: ["government", "admin"], required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
    consumedAt: { type: Date },
    claimId: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

RegistrationInviteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RegistrationInvite: Model<IRegistrationInviteDoc> =
  mongoose.models.RegistrationInvite ||
  mongoose.model<IRegistrationInviteDoc>("RegistrationInvite", RegistrationInviteSchema);
