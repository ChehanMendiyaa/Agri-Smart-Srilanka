import "server-only";
import { Types } from "mongoose";
import { intelligenceRepo, userRepo } from "@/lib/server/repositories";
import type { UserRole } from "@/lib/shared/schemas";

export interface NotifyInput {
  audience: {
    userId?: string;
    role?: UserRole | "all";
    districtIds?: string[];
  };
  type: "weather" | "oversupply" | "disease" | "marketplace" | "directive" | "system";
  severity?: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  body: string;
  link?: string;
  source?: string;
}

/**
 * Central notification service: stores Notification records in MongoDB and returns estimated recipient count.
 */
export async function notify(input: NotifyInput): Promise<{ recipientCount: number }> {
  const audienceDoc: {
    userId?: Types.ObjectId;
    role?: UserRole | "all";
    districtIds: string[];
  } = {
    districtIds: input.audience.districtIds ?? [],
  };

  if (input.audience.userId && Types.ObjectId.isValid(input.audience.userId)) {
    audienceDoc.userId = new Types.ObjectId(input.audience.userId);
  }
  if (input.audience.role) {
    audienceDoc.role = input.audience.role;
  }

  await intelligenceRepo.createNotification({
    audience: audienceDoc,
    type: input.type,
    severity: input.severity ?? "INFO",
    title: input.title,
    body: input.body,
    link: input.link,
    readBy: [],
    deletedBy: [],
    source: input.source ?? "user",
  });

  if (audienceDoc.userId) {
    return { recipientCount: 1 };
  }

  const users = await userRepo.list({
    active: true,
    role:
      audienceDoc.role && audienceDoc.role !== "all"
        ? audienceDoc.role
        : undefined,
  });

  if (audienceDoc.districtIds.length === 0) {
    return { recipientCount: users.length };
  }

  const normalizedDistricts = new Set(
    audienceDoc.districtIds.map((d) => d.toLowerCase().trim())
  );
  const matched = users.filter((u) => {
    const ud = (u.district || "").toLowerCase().trim();
    const slug = ud.replace(/\s+/g, "-");
    return normalizedDistricts.has(ud) || normalizedDistricts.has(slug);
  });

  return { recipientCount: matched.length };
}
