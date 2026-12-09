import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  id: z.string().trim().min(1).optional(),
  all: z.boolean().optional(),
  read: z.boolean().optional(),
  deleted: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid notification action.", error: "Invalid notification action." },
        { status: 400 }
      );
    }

    if (parsed.data.all) {
      const updatedCount = await intelligenceRepo.markAllNotificationsRead({
        userId: auth.user.id,
        role: auth.user.role,
        district: auth.user.district,
      });
      return NextResponse.json({ success: true, data: { updatedCount } });
    }

    if (!parsed.data.id) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Notification id or all=true is required.", error: "Notification id or all=true is required." },
        { status: 400 }
      );
    }

    if (parsed.data.deleted) {
      const ok = await intelligenceRepo.softDeleteNotification(auth.user.id, parsed.data.id);
      if (!ok) {
        return NextResponse.json(
          { success: false, code: "ERR_NOT_FOUND", message: "Notification not found.", error: "Notification not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ success: true, data: { deleted: true } });
    }

    const ok = await intelligenceRepo.markNotificationRead(
      auth.user.id,
      parsed.data.id,
      parsed.data.read ?? true
    );
    if (!ok) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Notification not found.", error: "Notification not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { read: parsed.data.read ?? true },
    });
  } catch (err) {
    console.error("PATCH /api/notifications/read error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update notification status.", error: "Unable to update notification status." },
      { status: 500 }
    );
  }
}
