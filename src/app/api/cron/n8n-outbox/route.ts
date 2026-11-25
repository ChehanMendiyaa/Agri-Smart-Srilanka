import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { retryPendingN8nDeliveries } from "@/lib/server/services/notifyService";

export const dynamic = "force-dynamic";

function hasValidCronSecret(value: string | null, expected: string): boolean {
  if (!value || expected.length < 32) return false;
  const supplied = Buffer.from(value);
  const configured = Buffer.from(expected);
  return supplied.length === configured.length && timingSafeEqual(supplied, configured);
}

export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim() || "";
  if (!hasValidCronSecret(req.headers.get("x-cron-secret"), secret)) {
    return NextResponse.json(
      { success: false, error: "Invalid or missing cron secret." },
      { status: 401 }
    );
  }

  try {
    const processed = await retryPendingN8nDeliveries(10);
    return NextResponse.json({ success: true, data: { processed } });
  } catch (error) {
    console.error("POST /api/cron/n8n-outbox error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to process n8n delivery queue." },
      { status: 500 }
    );
  }
}
