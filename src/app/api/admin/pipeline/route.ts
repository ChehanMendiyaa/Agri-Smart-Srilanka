import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { pipelineRepo, referenceRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const summary = await pipelineRepo.getAdminPipelineSummary();
    return NextResponse.json({ success: true, data: summary });
  } catch (err) {
    console.error("GET /api/admin/pipeline error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load pipeline governance summary.", error: "Unable to load pipeline governance summary." },
      { status: 500 }
    );
  }
}

const reviewSchema = z.object({
  id: z.string().trim().min(1),
  decision: z.enum(["approved", "rejected"]),
  overridePriceLKRPerKg: z.coerce.number().positive().optional(),
  overrideCropId: z.string().trim().optional(),
  overrideMarketId: z.string().trim().optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid quarantine review request.", error: "Invalid quarantine review request." },
        { status: 400 }
      );
    }

    const row = await pipelineRepo.reviewQuarantineRow({
      id: parsed.data.id,
      decision: parsed.data.decision,
      reviewerEmail: auth.user.email,
      overridePriceLKRPerKg: parsed.data.overridePriceLKRPerKg,
      overrideCropId: parsed.data.overrideCropId,
      overrideMarketId: parsed.data.overrideMarketId,
    });

    await referenceRepo.logAudit({
      actorId: auth.user.id,
      action: `QUARANTINE_${parsed.data.decision.toUpperCase()}`,
      entity: "QuarantineRow",
      entityId: parsed.data.id,
    });

    return NextResponse.json({ success: true, data: { row } });
  } catch (err) {
    console.error("PATCH /api/admin/pipeline error:", err);
    return NextResponse.json(
      {
        success: false, code: "ERR_INVALID_INPUT", message: err instanceof Error ? err.message : "Unable to update quarantine row.",
        error: err instanceof Error ? err.message : "Unable to update quarantine row.",
      },
      { status: 400 }
    );
  }
}

const manualImportSchema = z.object({
  sourceId: z.enum(["cbsl_daily", "harti_bulletin", "dcs_srilanka"]),
  sourceUrl: z.string().trim().url().default("https://www.cbsl.gov.lk/en/statistics/economic-indicators/price-report"),
  csvText: z.string().min(10).max(500_000),
});

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = manualImportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid manual source import payload.", error: "Invalid manual source import payload." },
        { status: 400 }
      );
    }

    const result = await pipelineRepo.importManualSourceRows({
      sourceId: parsed.data.sourceId,
      sourceUrl: parsed.data.sourceUrl,
      csvText: parsed.data.csvText,
      reviewerEmail: auth.user.email,
    });

    await referenceRepo.logAudit({
      actorId: auth.user.id,
      action: "MANUAL_SOURCE_IMPORT",
      entity: "DataSource",
      entityId: parsed.data.sourceId,
      metadata: result,
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/pipeline error:", err);
    return NextResponse.json(
      {
        success: false, code: "ERR_INVALID_INPUT", message: err instanceof Error ? err.message : "Manual import failed.",
        error: err instanceof Error ? err.message : "Manual import failed.",
      },
      { status: 400 }
    );
  }
}
