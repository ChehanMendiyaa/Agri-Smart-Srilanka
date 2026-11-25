import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireApiRole } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  const checkedAt = new Date().toISOString();

  let dbStatus: "ok" | "error" = "error";
  let dbLatencyMs: number | null = null;
  try {
    const start = Date.now();
    await connectDB();
    await mongoose.connection.db?.admin().ping();
    dbStatus = "ok";
    dbLatencyMs = Date.now() - start;
  } catch {
    dbStatus = "error";
  }

  let openMeteoStatus: "ok" | "error" = "error";
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=6.9271&longitude=79.8612&current=temperature_2m",
      { signal: controller.signal, cache: "no-store" }
    );
    clearTimeout(timer);
    if (res.ok) openMeteoStatus = "ok";
  } catch {
    openMeteoStatus = "error";
  }

  return NextResponse.json({
    success: true,
    data: {
      checkedAt,
      mongodb: { status: dbStatus, latencyMs: dbLatencyMs },
      gemini: {
        configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
        model: process.env.GEMINI_MODEL?.trim() || null,
      },
      openMeteo: { status: openMeteoStatus },
      n8n: {
        webhookUrlConfigured: Boolean(process.env.N8N_WEBHOOK_URL?.trim()),
        secretConfigured: Boolean(process.env.N8N_WEBHOOK_SECRET?.trim()),
        externalDeliveryEnabled: Boolean(
          process.env.N8N_WEBHOOK_URL?.trim() &&
            process.env.N8N_WEBHOOK_SECRET &&
            process.env.N8N_WEBHOOK_SECRET.trim().length >= 32
        ),
        cronRetryConfigured: Boolean(
          process.env.CRON_SECRET && process.env.CRON_SECRET.trim().length >= 32
        ),
      },
    },
  });
}
