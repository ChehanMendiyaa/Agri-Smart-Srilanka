import { NextRequest, NextResponse } from "next/server";
import { getDistrictWeather } from "@/lib/intelligence/weatherService";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const districtId = searchParams.get("district") || "nuwara-eliya";

    const report = await getDistrictWeather(districtId);

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Weather Service Error", message: err.message },
      { status: 500 }
    );
  }
}
