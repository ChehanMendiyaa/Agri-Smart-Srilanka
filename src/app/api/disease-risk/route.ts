import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { pipelineRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  districtId: z.string().trim().max(80).optional(),
  cropId: z.string().trim().max(80).optional(),
  includeOptIn: z.enum(["true", "false"]).optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const parsed = querySchema.safeParse({
      districtId: searchParams.get("districtId") || undefined,
      cropId: searchParams.get("cropId") || undefined,
      includeOptIn: searchParams.get("includeOptIn") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid disease risk query parameters.", error: "Invalid disease risk query parameters." },
        { status: 400 }
      );
    }

    const data = await pipelineRepo.listDiseaseRisk({
      districtId: parsed.data.districtId,
      cropId: parsed.data.cropId,
      includeUnverifiedOptIn: parsed.data.includeOptIn === "true" && auth.user.role === "admin",
    });

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (err) {
    console.error("GET /api/disease-risk error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load disease risk indices.", error: "Unable to load disease risk indices." },
      { status: 500 }
    );
  }
}
