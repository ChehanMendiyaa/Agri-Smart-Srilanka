import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";
import { generateNationalForecastFromDB } from "@/lib/server/services/demandForecastingService";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["government", "admin", "farmer"]);
  if (auth.response) return auth.response;

  try {
    const forecast = await generateNationalForecastFromDB();
    const crop = forecast.cropForecasts.find((c) => c.cropId === id.toLowerCase());
    if (!crop) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Crop forecast not found.", error: "Crop forecast not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        season: forecast.summary.season,
        crop,
      },
    });
  } catch (err) {
    console.error("GET /api/forecast/crop/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to compute crop forecast.", error: "Unable to compute crop forecast." },
      { status: 500 }
    );
  }
}
