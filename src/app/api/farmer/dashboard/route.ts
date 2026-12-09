import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";
import {
  cultivationRepo,
  farmRepo,
  intelligenceRepo,
  marketplaceRepo,
  referenceRepo,
} from "@/lib/server/repositories";
import { evaluateCropsForFarmFromDB } from "@/lib/server/services/cropSuitabilityService";
import { getDistrictWeatherCached } from "@/lib/server/services/weatherService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;

  try {
    const [farms, cultivations, crops, districts, latestPrices, requirements, notifications] =
      await Promise.all([
        farmRepo.listByOwner(auth.user.id),
        cultivationRepo.listByOwner(auth.user.id),
        referenceRepo.listCrops(true),
        referenceRepo.listDistricts(),
        referenceRepo.listMarketPrices({ latestOnly: true }),
        marketplaceRepo.listBuyerRequirements({ status: "Active Seeking" }),
        intelligenceRepo.listNotificationsForUser({
          userId: auth.user.id,
          role: auth.user.role,
          district: auth.user.district,
        }),
      ]);

    const primaryFarm = farms[0] ?? null;
    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const districtMap = new Map(districts.map((d) => [d.id, d]));

    const activeCultivations = cultivations.filter((c) => c.status !== "Harvested");
    const totalExpectedHarvestKg = activeCultivations.reduce(
      (sum, c) => sum + c.expectedYieldKg,
      0
    );

    const primaryDistrict = primaryFarm
      ? districtMap.get(primaryFarm.districtId)
      : districtMap.get((auth.user.district || "nuwara-eliya").toLowerCase().replace(/\s+/g, "-"));

    const districtId = primaryDistrict?.id || "nuwara-eliya";

    const [weather, recommendations] = await Promise.all([
      getDistrictWeatherCached(districtId),
      evaluateCropsForFarmFromDB({
        districtId,
        agroZone: primaryFarm?.agroZone,
        elevationM: primaryFarm?.elevationM,
        soilType: primaryFarm?.soilType,
        soilPh: primaryFarm?.soilPh,
        waterSource: primaryFarm?.waterSource,
        landSizeAcres: primaryFarm?.landSizeAcres ?? 2,
        currentSeason: "Maha",
        landType: primaryFarm?.landType,
      }),
    ]);

    const unreadNotifications = notifications.filter(
      (n) => !n.readBy.some((id) => String(id) === auth.user.id)
    ).length;

    return NextResponse.json({
      success: true,
      data: {
        user: auth.user,
        primaryFarm: primaryFarm
          ? {
              ...primaryFarm.toObject(),
              _id: String(primaryFarm._id),
              districtName: primaryDistrict?.name ?? primaryFarm.districtId,
            }
          : null,
        farmCount: farms.length,
        cultivations: activeCultivations.map((c) => ({
          _id: String(c._id),
          cropId: c.cropId,
          cropName: cropMap.get(c.cropId)?.name ?? c.cropId,
          acres: c.acres,
          plantedDate: c.plantedDate,
          expectedHarvestDate: c.expectedHarvestDate,
          expectedYieldKg: c.expectedYieldKg,
          status: c.status,
        })),
        totalExpectedHarvestKg,
        openBuyerRequirementsCount: requirements.length,
        unreadNotifications,
        weather,
        recommendations: recommendations.slice(0, 4),
        marketPrices: latestPrices.prices.slice(0, 6),
      },
    });
  } catch (err) {
    console.error("GET /api/farmer/dashboard error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load farmer dashboard.", error: "Unable to load farmer dashboard." },
      { status: 500 }
    );
  }
}
