import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";
import {
  cultivationRepo,
  farmRepo,
  intelligenceRepo,
  marketplaceRepo,
  referenceRepo,
} from "@/lib/server/repositories";
import { generateNationalForecastFromDB } from "@/lib/server/services/demandForecastingService";
import type { DistrictWeatherReport } from "@/lib/shared/weatherTypes";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const [
      farms,
      cultivations,
      districts,
      crops,
      listings,
      weatherCaches,
      diseaseReports,
      directives,
      forecast,
    ] = await Promise.all([
      farmRepo.listAll(),
      cultivationRepo.listAll(),
      referenceRepo.listDistricts(false),
      referenceRepo.listCrops(false),
      marketplaceRepo.listHarvestListings(),
      referenceRepo.listWeatherCaches(),
      intelligenceRepo.listDiseaseReports({ confirmedOnly: true }),
      intelligenceRepo.listDirectives(),
      generateNationalForecastFromDB(),
    ]);

    const districtMap = new Map(districts.map((d) => [d.id, d]));
    const cropMap = new Map(crops.map((c) => [c.id, c]));

    const climateWatches = weatherCaches.map((wc) => {
      const payload = wc.payload as unknown as DistrictWeatherReport;
      const weeklyRainMm = Array.isArray(payload?.forecast7Days)
        ? Math.round(payload.forecast7Days.reduce((s, d) => s + (d.rainfallMm || 0), 0) * 10) / 10
        : 0;
      const topAlert = payload?.climateAlerts?.[0];
      return {
        districtId: wc.districtId,
        districtName: payload?.districtName || districtMap.get(wc.districtId)?.name || wc.districtId,
        severity: topAlert?.severity || "Low",
        title: topAlert?.title || "Normal conditions",
        description: topAlert?.description || "",
        weeklyRainMm,
        fetchedAt: wc.fetchedAt,
        source: payload?.dataSource || "Open-Meteo cache",
      };
    });

    const glutCrops = forecast.cropForecasts.filter(
      (c) => c.status === "Severe Glut" || c.status === "Oversupply Risk"
    );
    const unsoldListings = listings
      .filter((l) => l.status === "Available" || l.status === "Under Negotiation")
      .map((l) => ({
        _id: String(l._id),
        cropName: cropMap.get(l.cropId)?.name ?? l.cropId,
        districtName: districtMap.get(l.districtId)?.name ?? l.districtId,
        remainingKg: l.remainingKg,
        askingPricePerKg: l.askingPricePerKg,
        expectedDate: l.expectedDate,
        status: l.status,
      }));

    return NextResponse.json({
      success: true,
      data: {
        counts: {
          farms: farms.length,
          activeCultivations: cultivations.filter((c) => c.status !== "Harvested").length,
          districts: districts.length,
          crops: crops.length,
          diseaseReports: diseaseReports.length,
          directives: directives.length,
        },
        farms: farms.map((f) => ({
          id: String(f._id),
          name: f.name,
          districtId: f.districtId,
          districtName: districtMap.get(f.districtId)?.name ?? f.districtId,
          agroZone: f.agroZone,
          landSizeAcres: f.landSizeAcres,
          waterSource: f.waterSource,
          lat: f.location.coordinates[1],
          lng: f.location.coordinates[0],
        })),
        climateWatches,
        foodWaste: {
          glutCrops,
          unsoldListings,
          totalGlutSurplusMT: Math.round(
            glutCrops.reduce((sum, c) => sum + Math.max(0, -c.gapMT), 0)
          ),
          totalUnsoldKg: Math.round(
            unsoldListings.reduce((sum, l) => sum + l.remainingKg, 0)
          ),
        },
        forecast,
      },
    });
  } catch (err) {
    console.error("GET /api/government/overview error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load government overview.", error: "Unable to load government overview." },
      { status: 500 }
    );
  }
}
