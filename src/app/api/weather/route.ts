import { NextRequest, NextResponse } from "next/server";
import { getDistrictWeather } from "@/lib/intelligence/weatherService";
import { getDistrictById } from "@/lib/data/sriLankaDistricts";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const districtId = searchParams.get("district") || "nuwara-eliya";
    if (!getDistrictById(districtId)) {
      return NextResponse.json({ error: "Unknown Sri Lankan district." }, { status: 400 });
    }

    const report = await getDistrictWeather(districtId);

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Weather service is temporarily unavailable." },
      { status: 500 }
    );
  }
}
