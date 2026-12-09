import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";
import { generateNationalForecastFromDB } from "@/lib/server/services/demandForecastingService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["government", "admin", "farmer"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const forecast = await generateNationalForecastFromDB();

    const cropForecasts = category
      ? forecast.cropForecasts.filter(
          (c) => c.category.toLowerCase() === category.toLowerCase()
        )
      : forecast.cropForecasts;

    return NextResponse.json({
      success: true,
      data: {
        dataStatus: forecast.dataStatus,
        dataCoverage: forecast.dataCoverage,
        season: forecast.summary.season,
        summary: forecast.summary,
        cropForecasts,
      },
    });
  } catch (err) {
    console.error("GET /api/forecast/national error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to compute national supply/demand forecast.", error: "Unable to compute national supply/demand forecast." },
      { status: 500 }
    );
  }
}
