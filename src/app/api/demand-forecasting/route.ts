import { NextRequest, NextResponse } from "next/server";
import { generateNationalDemandForecast } from "@/lib/intelligence/demandForecastingEngine";

export async function GET(req: NextRequest) {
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
      dataStatus: forecast.dataStatus,
      dataCoverage: forecast.dataCoverage,
      forecastPeriod: forecast.summary.season,
      season: forecast.summary.season,
      summary: forecast.summary,
      cropForecasts: crops,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Demand Forecasting Error", message: err.message },
      { status: 500 }
    );
  }
}
