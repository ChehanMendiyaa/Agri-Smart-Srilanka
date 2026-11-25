import "server-only";
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUserDoc extends Document {
  email: string;
  passwordHash: string;
  role: "farmer" | "government" | "buyer" | "admin";
  name: string;
  phone: string;
  title?: string;
  district?: string;
  organization?: string;
  language: "en" | "si" | "ta";
  active: boolean;
  source: string;
  sessionVersion: number;
  isInitialAdmin: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDoc>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["farmer", "government", "buyer", "admin"],
      default: "farmer",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    title: { type: String, trim: true },
    district: { type: String, trim: true },
    organization: { type: String, trim: true },
    language: { type: String, enum: ["en", "si", "ta"], default: "en" },
    active: { type: Boolean, default: true },
    source: { type: String, default: "user" },
    sessionVersion: { type: Number, default: 0, min: 0 },
    isInitialAdmin: { type: Boolean, default: false, select: false },
  },
  { timestamps: true }
);

UserSchema.index(
  { isInitialAdmin: 1 },
  { unique: true, partialFilterExpression: { isInitialAdmin: true } }
);

export const User: Model<IUserDoc> =
  mongoose.models.User || mongoose.model<IUserDoc>("User", UserSchema);
