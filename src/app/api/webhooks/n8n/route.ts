import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { notify } from "@/lib/server/services/notifyService";

const webhookSchema = z.object({
  eventId: z.string().trim().min(8).max(200).regex(/^[A-Za-z0-9._:-]+$/).optional(),
  workflow: z.enum([
    "WEATHER_ALERT",
    "OVERSUPPLY_NOTIFICATION",
    "DISEASE_MONITORING",
    "HARVEST_NOTIFICATION",
    "CULTIVATION_REMINDER",
  ]),
  district: z.string().trim().max(80).optional(),
  cropName: z.string().trim().max(120).optional(),
  title: z.string().trim().min(1).max(180).optional(),
  message: z.string().trim().min(1).max(2000),
  severity: z.enum(["INFO", "WARNING", "CRITICAL"]).default("INFO"),
  targetUserRole: z.enum(["FARMER", "OFFICER", "BUYER", "ALL"]).default("FARMER"),
  link: z.string().trim().max(240).optional(),
});

const ROLE_MAP = {
  FARMER: "farmer",
  OFFICER: "government",
  BUYER: "buyer",
  ALL: "all",
} as const;

const TYPE_MAP = {
  WEATHER_ALERT: "weather",
  OVERSUPPLY_NOTIFICATION: "oversupply",
  DISEASE_MONITORING: "disease",
  HARVEST_NOTIFICATION: "marketplace",
  CULTIVATION_REMINDER: "system",
} as const;

export async function POST(req: NextRequest) {
  try {
    const suppliedSecret = req.headers.get("x-n8n-secret");
    const configuredSecret = process.env.N8N_WEBHOOK_SECRET?.trim();

    if (!configuredSecret || configuredSecret.length < 32) {
      return NextResponse.json(
        { success: false, error: "Webhook integration is not configured." },
        { status: 503 }
      );
    }

    if (!suppliedSecret) {
      return NextResponse.json(
        { success: false, error: "Unauthorized webhook token." },
        { status: 401 }
      );
    }

    const supplied = Buffer.from(suppliedSecret);
    const expected = Buffer.from(configuredSecret);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized webhook token." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validation = webhookSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "Invalid webhook payload." },
        { status: 400 }
      );
    }

    const event = validation.data;
    const headerEventId = req.headers.get("idempotency-key")?.trim();
    if (headerEventId && event.eventId && headerEventId !== event.eventId) {
      return NextResponse.json(
        { success: false, error: "Webhook idempotency keys do not match." },
        { status: 400 }
      );
    }
    const eventId = headerEventId || event.eventId;
    if (!eventId || !/^[A-Za-z0-9._:-]{8,200}$/.test(eventId)) {
      return NextResponse.json(
        { success: false, error: "A valid event ID or Idempotency-Key is required." },
        { status: 400 }
      );
    }
    const defaultTitle =
      event.title ||
      (event.workflow === "WEATHER_ALERT"
        ? `Weather Advisory${event.district ? ` (${event.district})` : ""}`
        : event.workflow === "OVERSUPPLY_NOTIFICATION"
          ? `Oversupply Alert${event.cropName ? ` (${event.cropName})` : ""}`
          : event.workflow === "DISEASE_MONITORING"
            ? `Disease Surveillance Alert${event.district ? ` (${event.district})` : ""}`
            : event.workflow === "HARVEST_NOTIFICATION"
              ? `Harvest Opportunity${event.cropName ? ` (${event.cropName})` : ""}`
              : "Seasonal Cultivation Reminder");

    const { recipientCount } = await notify({
      idempotencyKey: eventId,
      audience: {
        role: ROLE_MAP[event.targetUserRole],
        districtIds: event.district ? [event.district] : [],
      },
      type: TYPE_MAP[event.workflow],
      severity: event.severity,
      title: defaultTitle,
      body: event.message,
      link: event.link || "/farmer/notifications",
      source: "n8n",
    });

    return NextResponse.json({
      success: true,
      data: {
        processedAt: new Date().toISOString(),
        workflowExecuted: event.workflow,
        targetRole: ROLE_MAP[event.targetUserRole],
        recipientCount,
      },
      recipientCount,
    });
  } catch (err) {
    console.error("POST /api/webhooks/n8n error:", err);
    return NextResponse.json(
      { success: false, error: "n8n webhook processing failed." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      configured: Boolean(
        process.env.N8N_WEBHOOK_SECRET && process.env.N8N_WEBHOOK_SECRET.trim().length >= 32
      ),
      service: "AgriSmart Sri Lanka n8n Webhook Gateway",
      supportedWorkflows: [
        "WEATHER_ALERT",
        "OVERSUPPLY_NOTIFICATION",
        "DISEASE_MONITORING",
        "HARVEST_NOTIFICATION",
        "CULTIVATION_REMINDER",
      ],
    },
  });
}
