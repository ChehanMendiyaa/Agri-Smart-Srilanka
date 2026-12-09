import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";
import { cultivationRepo, referenceRepo } from "@/lib/server/repositories";
import { getDistrictWeatherCached } from "@/lib/server/services/weatherService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const requestedDistrict = searchParams.get("district") || auth.user.district || "nuwara-eliya";
    const district = await referenceRepo.getDistrictById(requestedDistrict);
    if (!district) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Unknown Sri Lankan district.", error: "Unknown Sri Lankan district." },
        { status: 400 }
      );
    }

    const report = await getDistrictWeatherCached(district.id);

    if (auth.user.role === "farmer") {
      const cultivations = await cultivationRepo.listByOwner(auth.user.id);
      const nearHarvest = cultivations.filter((c) => {
        const daysAway =
          (new Date(c.expectedHarvestDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        return daysAway >= -7 && daysAway <= 21 && c.status !== "Harvested";
      });
      if (nearHarvest.length > 0) {
        const weeklyRain = report.forecast7Days.reduce((sum, d) => sum + d.rainfallMm, 0);
        report.harvestingAdvisory =
          weeklyRain > 60
            ? `You have ${nearHarvest.length} plot(s) approaching harvest within 3 weeks. Forecast shows ${weeklyRain.toFixed(1)} mm rainfall over 7 days — schedule picking between showers and prepare covered drying/storage.`
            : `You have ${nearHarvest.length} plot(s) approaching harvest within 3 weeks. 7-day forecast (${weeklyRain.toFixed(1)} mm total rain) supports normal field harvest operations.`;
      }
    }

    return NextResponse.json({
      success: true,
      data: { report },
      report,
    });
  } catch (err) {
    console.error("GET /api/weather error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Weather service is temporarily unavailable.", error: "Weather service is temporarily unavailable." },
      { status: 500 }
    );
  }
}
