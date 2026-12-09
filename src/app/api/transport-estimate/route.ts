import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { estimateTransportFromDB } from "@/lib/server/services/transportService";

export const dynamic = "force-dynamic";

const schema = z.object({
  origin: z.string().trim().min(1).max(80),
  destination: z.string().trim().min(1).max(160),
  weight: z.coerce.number().positive().max(1000),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const parsed = schema.safeParse({
      origin: searchParams.get("origin") || "",
      destination: searchParams.get("destination") || "",
      weight: searchParams.get("weight") || "",
    });
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid origin, destination, or cargo weight.", error: "Invalid origin, destination, or cargo weight." },
        { status: 400 }
      );
    }

    const estimate = await estimateTransportFromDB({
      origin: parsed.data.origin,
      destination: parsed.data.destination,
      weightMT: parsed.data.weight,
    });

    if (!estimate) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Origin district or destination market not found.", error: "Origin district or destination market not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { estimate } });
  } catch (err) {
    console.error("GET /api/transport-estimate error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to estimate transport cost.", error: "Unable to estimate transport cost." },
      { status: 500 }
    );
  }
}
