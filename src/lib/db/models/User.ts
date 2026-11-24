import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  email: string;
  name: string;
  passwordHash?: string;
  role: "farmer" | "government" | "buyer" | "admin";
  phone: string;
  title?: string;
  district?: string;
  organization?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String },
    role: {
      type: String,
      enum: ["farmer", "government", "buyer", "admin"],
      default: "farmer",
    },
    phone: { type: String, required: true },
    title: { type: String },
    district: { type: String },
    organization: { type: String },
  },
  { timestamps: true }
);

export const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
