import "server-only";
import { Types } from "mongoose";
import { connectDB } from "../db";
import { User, type IUserDoc } from "../models";
import type { AppLanguage, UserRole } from "@/lib/shared/schemas";

export const userRepo = {
  async findByEmail(email: string): Promise<IUserDoc | null> {
    await connectDB();
    return User.findOne({ email: email.toLowerCase().trim() });
  },

  async findById(id: string): Promise<IUserDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(id)) return null;
    return User.findById(id).select("-passwordHash");
  },

  async create(data: {
    email: string;
    passwordHash: string;
    role: UserRole;
    name: string;
    phone: string;
    title?: string;
    district?: string;
    organization?: string;
    language?: AppLanguage;
    active?: boolean;
    source?: string;
    isInitialAdmin?: boolean;
  }): Promise<IUserDoc> {
    await connectDB();
    return User.create({
      ...data,
      email: data.email.toLowerCase().trim(),
      language: data.language ?? "en",
      active: data.active ?? true,
      source: data.source ?? "user",
    });
  },

  async countActiveAdmins(): Promise<number> {
    await connectDB();
    return User.countDocuments({ role: "admin", active: true });
  },

  async countAdmins(): Promise<number> {
    await connectDB();
    return User.countDocuments({ role: "admin" });
  },

  async revokeSessions(userId: string): Promise<boolean> {
    await connectDB();
    if (!Types.ObjectId.isValid(userId)) return false;
    const result = await User.updateOne(
      { _id: userId },
      { $inc: { sessionVersion: 1 } }
    );
    return result.matchedCount === 1;
  },

  async list(filter?: { role?: UserRole; active?: boolean }): Promise<IUserDoc[]> {
    await connectDB();
    const query: Record<string, unknown> = {};
    if (filter?.role) query.role = filter.role;
    if (typeof filter?.active === "boolean") query.active = filter.active;
    return User.find(query).select("-passwordHash").sort({ createdAt: -1 });
  },

  async upsertByEmail(data: {
    email: string;
    passwordHash: string;
    role: UserRole;
    name: string;
    phone: string;
    title?: string;
    district?: string;
    organization?: string;
    language?: AppLanguage;
    active?: boolean;
    source?: string;
  }): Promise<IUserDoc> {
    await connectDB();
    const email = data.email.toLowerCase().trim();
    const doc = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: data.name,
          role: data.role,
          phone: data.phone,
          title: data.title,
          district: data.district,
          organization: data.organization,
          language: data.language ?? "en",
          active: data.active ?? true,
          source: data.source ?? "user",
          passwordHash: data.passwordHash,
        },
        $setOnInsert: { email },
      },
      { upsert: true, new: true }
    );
    return doc;
  },

  async updateLanguage(userId: string, language: AppLanguage): Promise<IUserDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(userId)) return null;
    return User.findByIdAndUpdate(userId, { $set: { language } }, { new: true }).select(
      "-passwordHash"
    );
  },

  async updateUserAdmin(
    userId: string,
    updates: Partial<Pick<IUserDoc, "role" | "active" | "passwordHash" | "district" | "name">>
  ): Promise<IUserDoc | null> {
    await connectDB();
    if (!Types.ObjectId.isValid(userId)) return null;
    const invalidatesSessions =
      updates.passwordHash !== undefined ||
      updates.active !== undefined ||
      updates.role !== undefined;
    return User.findByIdAndUpdate(
      userId,
      {
        $set: updates,
        ...(invalidatesSessions ? { $inc: { sessionVersion: 1 } } : {}),
      },
      { new: true }
    ).select("-passwordHash");
  },
};
