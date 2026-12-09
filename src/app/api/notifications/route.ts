import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || undefined;
    const summaryOnly = searchParams.get("summary") === "true";

    const items = await intelligenceRepo.listNotificationsForUser({
      userId: auth.user.id,
      role: auth.user.role,
      district: auth.user.district,
      type,
    });

    const unreadCount = items.filter(
      (n) => !n.readBy.some((id) => String(id) === auth.user.id)
    ).length;

    if (summaryOnly) {
      return NextResponse.json({
        success: true,
        data: { unreadCount },
      });
    }

    const notifications = items.map((n) => ({
      _id: String(n._id),
      type: n.type,
      severity: n.severity,
      title: n.title,
      body: n.body,
      link: n.link,
      isRead: n.readBy.some((id) => String(id) === auth.user.id),
      createdAt: n.createdAt,
      source: n.source,
    }));

    return NextResponse.json({
      success: true,
      data: { unreadCount, notifications },
    });
  } catch (err) {
    console.error("GET /api/notifications error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load notifications.", error: "Unable to load notifications." },
      { status: 500 }
    );
  }
}
