import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireApiRole } from "@/lib/server/auth";
import { cultivationRepo, farmRepo, referenceRepo } from "@/lib/server/repositories";
import { cultivationInputSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const [cultivations, crops, farms] = await Promise.all([
      auth.user.role === "farmer"
        ? cultivationRepo.listByOwner(auth.user.id)
        : cultivationRepo.listAll(),
      referenceRepo.listCrops(true),
      auth.user.role === "farmer"
        ? farmRepo.listByOwner(auth.user.id)
        : farmRepo.listAll(),
    ]);

    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const farmMap = new Map(farms.map((f) => [String(f._id), f]));

    const enriched = cultivations.map((c) => {
      const crop = cropMap.get(c.cropId);
      const farm = farmMap.get(String(c.farmId));
      return {
        _id: String(c._id),
        farmId: String(c.farmId),
        farmName: farm?.name ?? "Farm",
        districtId: farm?.districtId ?? null,
        ownerId: String(c.ownerId),
        cropId: c.cropId,
        cropName: crop?.name ?? c.cropId,
        acres: c.acres,
        plantedDate: c.plantedDate,
        expectedHarvestDate: c.expectedHarvestDate,
        expectedYieldKg: c.expectedYieldKg,
        contractedKg: c.contractedKg,
        status: c.status,
        source: c.source,
      };
    });

    return NextResponse.json({
      success: true,
      data: { cultivations: enriched },
    });
  } catch (err) {
    console.error("GET /api/cultivations error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load cultivations.", error: "Unable to load cultivations." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = cultivationInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false, code: "ERR_INVALID_INPUT", message: parsed.error.issues[0]?.message || "Invalid cultivation input.",
          error: parsed.error.issues[0]?.message || "Invalid cultivation input.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { farmId, cropId, acres, plantedDate, expectedHarvestDate, expectedYieldKg, status } =
      parsed.data;

    const farm = await farmRepo.getById(farmId);
    if (!farm || String(farm.ownerId) !== auth.user.id) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Farm not found for your account.", error: "Farm not found for your account." },
        { status: 404 }
      );
    }

    const crop = await referenceRepo.getCropById(cropId);
    if (!crop) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Selected crop was not found.", error: "Selected crop was not found." },
        { status: 400 }
      );
    }

    const existingOnFarm = await cultivationRepo.listByFarm(farmId);
    const activeUsedAcres = existingOnFarm
      .filter((c) => c.status !== "Harvested")
      .reduce((sum, c) => sum + c.acres, 0);

    if (activeUsedAcres + acres > farm.landSizeAcres + 0.0001) {
      const remaining = Math.max(0, Math.round((farm.landSizeAcres - activeUsedAcres) * 100) / 100);
      return NextResponse.json(
        {
          success: false, code: "ERR_INVALID_INPUT", message: `Plot size exceeds remaining farm acreage (${remaining} acres available of ${farm.landSizeAcres} acres).`,
          error: `Plot size exceeds remaining farm acreage (${remaining} acres available of ${farm.landSizeAcres} acres).`,
        },
        { status: 400 }
      );
    }

    const computedYieldKg =
      typeof expectedYieldKg === "number" && expectedYieldKg > 0
        ? Math.round(expectedYieldKg)
        : Math.round(crop.avgYieldPerAcreKg * acres);

    const created = await cultivationRepo.create({
      farmId: new Types.ObjectId(farmId),
      ownerId: new Types.ObjectId(auth.user.id),
      cropId: crop.id,
      acres,
      plantedDate: new Date(plantedDate),
      expectedHarvestDate: new Date(expectedHarvestDate),
      expectedYieldKg: computedYieldKg,
      contractedKg: 0,
      status,
      source: "user",
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          cultivation: {
            ...created.toObject(),
            _id: String(created._id),
            farmId: String(created.farmId),
            ownerId: String(created.ownerId),
            cropName: crop.name,
            farmName: farm.name,
          },
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/cultivations error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to create cultivation.", error: "Unable to create cultivation." },
      { status: 500 }
    );
  }
}
