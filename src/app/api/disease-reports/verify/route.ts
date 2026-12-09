import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

const schema = z.object({
  reportId: z.string().trim().regex(/^[a-f\d]{24}$/i),
  expertOutcome: z.enum(["confirmed", "rejected", "inconclusive"]),
});

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ success: false, code: "ERR_INVALID_INPUT", message: "Invalid expert verification payload.", error: "Invalid expert verification payload." }, { status: 400 });
    }

    const report = await intelligenceRepo.verifyDiseaseReport(
      parsed.data.reportId,
      auth.user.id,
      parsed.data.expertOutcome
    );
    if (!report) {
      return NextResponse.json({ success: false, code: "ERR_CONFLICT", message: "Report not found or already expert-verified.", error: "Report not found or already expert-verified." }, { status: 409 });
    }

    // Structured outcome logs support later calibration analysis; do not log images or personal details.
    console.info(JSON.stringify({
      event: "disease_screening.expert_verified",
      reportId: String(report._id),
      screeningScore: report.screeningScore ?? report.confidence ?? null,
      expertOutcome: report.expertOutcome,
      modelVersion: report.modelVersion ?? report.modelName ?? "unknown",
      verifiedBy: auth.user.id,
      verifiedAt: report.expertVerifiedAt?.toISOString() ?? null,
    }));

    return NextResponse.json({
      success: true,
      data: {
        reportId: String(report._id),
        expertOutcome: report.expertOutcome,
        expertVerifiedAt: report.expertVerifiedAt,
      },
    });
  } catch {
    return NextResponse.json({ success: false, code: "ERR_SERVER_ERROR", message: "Could not verify disease screening.", error: "Could not verify disease screening." }, { status: 500 });
  }
}
