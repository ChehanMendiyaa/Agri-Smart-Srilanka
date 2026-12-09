import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { pipelineRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  crop: z.string().trim().max(80).optional(),
  market: z.string().trim().max(120).optional(),
  priceType: z.enum(["wholesale", "retail", "farmgate"]).optional(),
  estimates: z.enum(["true", "false"]).optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const parsed = querySchema.safeParse({
      crop: searchParams.get("crop") || undefined,
      market: searchParams.get("market") || undefined,
      priceType: searchParams.get("priceType") || undefined,
      estimates: searchParams.get("estimates") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid forecast query parameters.", error: "Invalid forecast query parameters." },
        { status: 400 }
      );
    }

    const bundle = await pipelineRepo.getPriceForecastBundle({
      cropId: parsed.data.crop,
      marketId: parsed.data.market,
      priceType: parsed.data.priceType,
      includeEstimates: parsed.data.estimates === "true",
    });

    return NextResponse.json({
      success: true,
      data: bundle,
    });
  } catch (err) {
    console.error("GET /api/forecast/prices error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load price forecasts from database.", error: "Unable to load price forecasts from database." },
      { status: 500 }
    );
  }
}
