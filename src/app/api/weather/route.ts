import { NextRequest, NextResponse } from "next/server";
import { getDistrictWeather } from "@/lib/intelligence/weatherService";
import { getDistrictById } from "@/lib/data/sriLankaDistricts";
import { requireApiRole } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const districtId = searchParams.get("district") || auth.user.district || "nuwara-eliya";
    if (!getDistrictById(districtId)) {
      return NextResponse.json(
        { success: false, error: "Unknown Sri Lankan district." },
        { status: 400 }
      );
    }

    const report = await getDistrictWeather(districtId);

    return NextResponse.json({
      success: true,
      data: { report },
      report,
    });
  } catch (err) {
    console.error("GET /api/weather error:", err);
    return NextResponse.json(
      { success: false, error: "Weather service is temporarily unavailable." },
      { status: 500 }
    );
  }
}
