import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireApiRole } from "@/lib/server/auth";
import {
  cultivationRepo,
  farmRepo,
  marketplaceRepo,
  referenceRepo,
  userRepo,
} from "@/lib/server/repositories";
import { harvestListingInputSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "buyer", "government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const cropId = searchParams.get("cropId") || undefined;
    const districtId = searchParams.get("districtId") || undefined;
    const grade = searchParams.get("grade") || undefined;
    const status = searchParams.get("status") || undefined;
    const mine = searchParams.get("mine") === "true";
    const search = (searchParams.get("search") || "").trim().toLowerCase();

    const [listings, crops, districts, users, farms, latestPrices] = await Promise.all([
      marketplaceRepo.listHarvestListings({
        cropId,
        districtId,
        grade,
        status: mine ? status : status || undefined,
        ownerId: mine || auth.user.role === "farmer" && searchParams.get("all") !== "true" ? auth.user.id : undefined,
      }),
      referenceRepo.listCrops(true),
      referenceRepo.listDistricts(true),
      userRepo.list({}),
      farmRepo.listAll(),
      referenceRepo.listMarketPrices({ latestOnly: true }),
    ]);

    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const districtMap = new Map(districts.map((d) => [d.id, d]));
    const userMap = new Map(users.map((u) => [String(u._id), u]));
    const farmMap = new Map(farms.map((f) => [String(f._id), f]));
    const refPriceMap = new Map<string, number>();
    for (const p of latestPrices.prices) {
      if (!refPriceMap.has(p.cropId)) {
        refPriceMap.set(p.cropId, p.wholesale);
      }
    }

    const enriched = listings
      .filter((l) => (auth.user.role === "buyer" ? l.status !== "Withdrawn" && l.remainingKg > 0 : true))
      .map((l) => {
        const crop = cropMap.get(l.cropId);
        const dist = districtMap.get(l.districtId);
        const owner = userMap.get(String(l.ownerId));
        const farm = l.farmId ? farmMap.get(String(l.farmId)) : undefined;
        return {
          _id: String(l._id),
          cultivationId: String(l.cultivationId),
          farmId: l.farmId ? String(l.farmId) : undefined,
          farmName: farm?.name ?? "Registered Farm",
          ownerId: String(l.ownerId),
          farmerName: owner?.name ?? "Grower",
          farmerPhone: owner?.phone ?? "",
          cropId: l.cropId,
          cropName: crop?.name ?? l.cropId,
          districtId: l.districtId,
          districtName: dist?.name ?? l.districtId,
          quantityKg: l.quantityKg,
          remainingKg: l.remainingKg,
          expectedDate: l.expectedDate,
          askingPricePerKg: l.askingPricePerKg,
          referenceWholesaleLKR: refPriceMap.get(l.cropId) ?? null,
          grade: l.grade,
          status: l.status,
          photo: l.photo || crop?.image,
          source: l.source,
        };
      })
      .filter((l) => {
        if (!search) return true;
        return (
          l.cropName.toLowerCase().includes(search) ||
          l.districtName.toLowerCase().includes(search) ||
          l.farmName.toLowerCase().includes(search)
        );
      });

    return NextResponse.json({
      success: true,
      data: { listings: enriched },
    });
  } catch (err) {
    console.error("GET /api/harvest-listings error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load harvest listings.", error: "Unable to load harvest listings." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = harvestListingInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: parsed.error.issues[0]?.message || "Invalid listing fields.", error: parsed.error.issues[0]?.message || "Invalid listing fields." },
        { status: 400 }
      );
    }

    const { cultivationId, cropId, quantityKg, expectedDate, askingPricePerKg, grade } = parsed.data;
    const cultivation = await cultivationRepo.getById(cultivationId);
    if (!cultivation || String(cultivation.ownerId) !== auth.user.id) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Cultivation plot not found for your account.", error: "Cultivation plot not found for your account." },
        { status: 404 }
      );
    }

    const existingListings = await marketplaceRepo.listHarvestListings({ ownerId: auth.user.id });
    const committedOnCultivation = existingListings
      .filter((l) => String(l.cultivationId) === cultivationId && l.status !== "Withdrawn")
      .reduce((sum, l) => sum + l.quantityKg, 0);

    const maxAvailable = Math.max(
      0,
      cultivation.expectedYieldKg - Math.max(cultivation.contractedKg, committedOnCultivation)
    );

    if (quantityKg > maxAvailable + 0.01) {
      return NextResponse.json(
        {
          success: false, code: "ERR_INVALID_INPUT", message: `Requested quantity exceeds remaining uncontracted plot yield (${Math.round(maxAvailable)} kg remaining).`,
          error: `Requested quantity exceeds remaining uncontracted plot yield (${Math.round(maxAvailable)} kg remaining).`,
        },
        { status: 400 }
      );
    }

    const farm = await farmRepo.getById(String(cultivation.farmId));
    const created = await marketplaceRepo.createHarvestListing({
      cultivationId: new Types.ObjectId(cultivationId),
      farmId: cultivation.farmId,
      ownerId: new Types.ObjectId(auth.user.id),
      cropId: cropId || cultivation.cropId,
      districtId: farm?.districtId ?? "nuwara-eliya",
      quantityKg,
      remainingKg: quantityKg,
      expectedDate: new Date(expectedDate),
      askingPricePerKg,
      grade,
      status: "Available",
      source: "user",
    });

    return NextResponse.json(
      { success: true, data: { listing: created } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/harvest-listings error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to publish harvest listing.", error: "Unable to publish harvest listing." },
      { status: 500 }
    );
  }
}
