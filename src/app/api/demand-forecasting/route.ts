import { NextRequest, NextResponse } from "next/server";
import { generateNationalDemandForecast } from "@/lib/intelligence/demandForecastingEngine";
import { requireApiRole } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["government", "admin", "farmer"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    const forecast = generateNationalDemandForecast();

    let crops = forecast.cropForecasts;
    if (category) {
      crops = crops.filter(
        (c) => c.category.toLowerCase() === category.toLowerCase()
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        dataStatus: forecast.dataStatus,
        dataCoverage: forecast.dataCoverage,
        forecastPeriod: forecast.summary.season,
        season: forecast.summary.season,
        summary: forecast.summary,
        cropForecasts: crops,
      },
      dataStatus: forecast.dataStatus,
      dataCoverage: forecast.dataCoverage,
      forecastPeriod: forecast.summary.season,
      season: forecast.summary.season,
      summary: forecast.summary,
      cropForecasts: crops,
    });
  } catch (err) {
    console.error("GET /api/demand-forecasting error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to load national demand forecast." },
      { status: 500 }
    );
  }
}
