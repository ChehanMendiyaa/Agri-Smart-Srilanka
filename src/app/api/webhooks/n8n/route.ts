import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

const webhookSchema = z.object({
  workflow: z.enum([
    "WEATHER_ALERT",
    "OVERSUPPLY_NOTIFICATION",
    "DISEASE_MONITORING",
    "HARVEST_NOTIFICATION",
    "CULTIVATION_REMINDER",
  ]),
  district: z.string().optional(),
  cropName: z.string().optional(),
  message: z.string().min(1),
  severity: z.enum(["INFO", "WARNING", "CRITICAL"]).default("INFO"),
  targetUserRole: z.enum(["FARMER", "OFFICER", "BUYER", "ALL"]).default("FARMER"),
});

export async function POST(req: NextRequest) {
  try {
    const suppliedSecret = req.headers.get("x-n8n-secret");
    const configuredSecret = process.env.N8N_WEBHOOK_SECRET;

    if (!configuredSecret || configuredSecret.length < 32) {
      return NextResponse.json({ error: "Webhook integration is not configured." }, { status: 503 });
    }

    const supplied = Buffer.from(suppliedSecret || "");
    const expected = Buffer.from(configuredSecret);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      return NextResponse.json({ error: "Unauthorized webhook token" }, { status: 401 });
    }

    const body = await req.json();
    const validation = webhookSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid webhook payload", details: validation.error.format() },
        { status: 400 }
      );
    }

    const event = validation.data;

    // Process n8n workflow events
    let eventLog = "";
    switch (event.workflow) {
      case "WEATHER_ALERT":
        eventLog = `[Workflow A: Weather Alert] Dispatched precipitation advisory to registered farmers in ${event.district || "target region"}: "${event.message}"`;
        break;
      case "OVERSUPPLY_NOTIFICATION":
        eventLog = `[Workflow B: Oversupply Notification] Broadcasted glut risk warning for ${event.cropName || "commodity"}: "${event.message}"`;
        break;
      case "DISEASE_MONITORING":
        eventLog = `[Workflow C: Regional Disease Monitoring] Alerted Agrarian Extension Officers regarding pathogen outbreak: "${event.message}"`;
        break;
      case "HARVEST_NOTIFICATION":
        eventLog = `[Workflow D: Upcoming Harvest Notification] Matched available crop volume with commercial supermarket buyers: "${event.message}"`;
        break;
      case "CULTIVATION_REMINDER":
        eventLog = `[Workflow E: Cultivation Reminder] Scheduled agronomic reminder for Maha/Yala seasonal calendar: "${event.message}"`;
        break;
    }

    return NextResponse.json({
      success: true,
      processedAt: new Date().toISOString(),
      workflowExecuted: event.workflow,
      targetRole: event.targetUserRole,
      log: eventLog,
      status: "accepted_demo_event_not_dispatched",
      demo: true,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "n8n Webhook Processing Error", message: err.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: process.env.N8N_WEBHOOK_SECRET ? "Configured; POST still requires signed secret" : "Not configured",
    service: "AgriSmart Sri Lanka n8n Webhook Gateway",
    demo: true,
    supportedWorkflows: [
      "WEATHER_ALERT (Workflow A)",
      "OVERSUPPLY_NOTIFICATION (Workflow B)",
      "DISEASE_MONITORING (Workflow C)",
      "HARVEST_NOTIFICATION (Workflow D)",
      "CULTIVATION_REMINDER (Workflow E)",
    ],
  });
}
