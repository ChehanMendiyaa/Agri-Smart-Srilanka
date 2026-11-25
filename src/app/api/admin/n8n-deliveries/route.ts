import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { referenceRepo } from "@/lib/server/repositories";
import { webhookDeliveryRepo } from "@/lib/server/repositories/webhookDeliveryRepo";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const deliveries = await webhookDeliveryRepo.listRecent();
    return NextResponse.json({
      success: true,
      data: {
        deliveries: deliveries.map((item) => ({
          eventId: item.eventId,
          workflow: item.workflow,
          status: item.status,
          attempts: item.attempts,
          nextAttemptAt: item.nextAttemptAt,
          lastAttemptAt: item.lastAttemptAt,
          deliveredAt: item.deliveredAt,
          lastStatusCode: item.lastStatusCode,
          lastError: item.lastError,
          createdAt: item.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error("GET /api/admin/n8n-deliveries error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to load n8n delivery history." },
      { status: 500 }
    );
  }
}

const retrySchema = z.object({ eventId: z.string().trim().min(1).max(200) });

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const parsed = retrySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "A valid event ID is required." },
        { status: 400 }
      );
    }
    const retried = await webhookDeliveryRepo.retryFailed(parsed.data.eventId);
    if (!retried) {
      return NextResponse.json(
        { success: false, error: "No failed delivery was found for that event." },
        { status: 404 }
      );
    }
    await referenceRepo.logAudit({
      actorId: auth.user.id,
      action: "N8N_DELIVERY_REQUEUED",
      entity: "WebhookDelivery",
      entityId: parsed.data.eventId,
    });
    return NextResponse.json({ success: true, data: { eventId: parsed.data.eventId, status: "pending" } });
  } catch (error) {
    console.error("POST /api/admin/n8n-deliveries error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to retry n8n delivery." },
      { status: 500 }
    );
  }
}
