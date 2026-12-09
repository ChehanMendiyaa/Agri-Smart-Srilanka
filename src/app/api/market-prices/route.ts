import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { referenceRepo } from "@/lib/server/repositories";
import { requireApiRole } from "@/lib/server/auth";
import { estimateTransportFromDB } from "@/lib/server/services/transportService";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  market: z.string().trim().max(160).optional(),
  cropId: z.string().trim().max(80).optional(),
  origin: z.string().trim().max(80).optional(),
  destination: z.string().trim().max(160).optional(),
  weight: z.coerce.number().positive().max(1000).optional(),
  history: z.enum(["true", "false"]).optional(),
  estimates: z.enum(["true", "false"]).optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const parsed = querySchema.safeParse({
      market: searchParams.get("market") || undefined,
      cropId: searchParams.get("cropId") || undefined,
      origin: searchParams.get("origin") || undefined,
      destination: searchParams.get("destination") || undefined,
      weight: searchParams.get("weight") || undefined,
      history: searchParams.get("history") || undefined,
      estimates: searchParams.get("estimates") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid market price query parameters.", error: "Invalid market price query parameters." },
        { status: 400 }
      );
    }

    const { market, cropId, origin, destination, weight, history, estimates } = parsed.data;
    const { markets, prices } = await referenceRepo.listMarketPrices({
      market,
      cropId,
      latestOnly: history !== "true",
      includeEstimates: estimates === "true",
    });

    let transportEstimate = null;
    if (origin && destination && weight) {
      transportEstimate = await estimateTransportFromDB({
        origin,
        destination,
        weightMT: weight,
      });
    }

    const latestAsOf = prices[0]?.asOf ?? null;
    const source = prices[0]?.source ?? "demo";

    return NextResponse.json({
      success: true,
      data: {
        source,
        asOf: latestAsOf,
        count: prices.length,
        markets,
        prices,
        transportEstimate,
      },
    });
  } catch (err) {
    console.error("Market prices GET failed:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load market prices from the database.", error: "Unable to load market prices from the database." },
      { status: 500 }
    );
  }
}
