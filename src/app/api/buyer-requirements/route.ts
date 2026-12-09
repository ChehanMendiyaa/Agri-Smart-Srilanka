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
import { buyerRequirementInputSchema } from "@/lib/shared/schemas";
import { notify } from "@/lib/server/services/notifyService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "buyer", "government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const mine = searchParams.get("mine") === "true";

    const [requirements, crops, users, farmerFarms, farmerCults] = await Promise.all([
      marketplaceRepo.listBuyerRequirements({
        buyerId: mine || auth.user.role === "buyer" ? auth.user.id : undefined,
      }),
      referenceRepo.listCrops(true),
      userRepo.list({}),
      auth.user.role === "farmer" ? farmRepo.listByOwner(auth.user.id) : Promise.resolve([]),
      auth.user.role === "farmer" ? cultivationRepo.listByOwner(auth.user.id) : Promise.resolve([]),
    ]);

    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const userMap = new Map(users.map((u) => [String(u._id), u]));

    const farmerDistrictNames = new Set(
      [
        auth.user.district || "",
        ...farmerFarms.map((f) => f.districtId),
      ]
        .filter(Boolean)
        .map((s) => s.toLowerCase().replace(/-/g, " "))
    );
    const farmerCropIds = new Set(farmerCults.map((c) => c.cropId));

    const enriched = requirements.map((r) => {
      const crop = cropMap.get(r.cropId);
      const buyer = userMap.get(String(r.buyerId));
      const districtMatch = r.preferredDistricts.some((d) =>
        farmerDistrictNames.has(d.toLowerCase().replace(/-/g, " "))
      );
      const cropMatch = farmerCropIds.has(r.cropId);
      const matchScore =
        auth.user.role === "farmer"
          ? (cropMatch ? 60 : 20) + (districtMatch ? 40 : 10)
          : null;

      return {
        _id: String(r._id),
        buyerId: String(r.buyerId),
        buyerName: buyer?.name ?? "Buyer",
        companyName: buyer?.organization ?? buyer?.name ?? "Commercial Buyer",
        buyerPhone: buyer?.phone ?? "",
        cropId: r.cropId,
        cropName: crop?.name ?? r.cropId,
        targetQuantityKg: r.targetQuantityKg,
        fulfilledKg: r.fulfilledKg,
        deadline: r.deadline,
        preferredDistricts: r.preferredDistricts,
        maxPricePerKg: r.maxPricePerKg,
        quality: r.quality,
        status: r.status,
        matchScore,
        source: r.source,
      };
    });

    if (auth.user.role === "farmer") {
      enriched.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    }

    return NextResponse.json({
      success: true,
      data: { requirements: enriched },
    });
  } catch (err) {
    console.error("GET /api/buyer-requirements error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load buyer requirements.", error: "Unable to load buyer requirements." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["buyer"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = buyerRequirementInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: parsed.error.issues[0]?.message || "Invalid requirement input.", error: parsed.error.issues[0]?.message || "Invalid requirement input." },
        { status: 400 }
      );
    }

    const crop = await referenceRepo.getCropById(parsed.data.cropId);
    if (!crop) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Selected crop was not found.", error: "Selected crop was not found." },
        { status: 400 }
      );
    }

    const created = await marketplaceRepo.createBuyerRequirement({
      buyerId: new Types.ObjectId(auth.user.id),
      cropId: crop.id,
      targetQuantityKg: parsed.data.targetQuantityKg,
      fulfilledKg: 0,
      deadline: new Date(parsed.data.deadline),
      preferredDistricts: parsed.data.preferredDistricts,
      maxPricePerKg: parsed.data.maxPricePerKg,
      quality: parsed.data.quality,
      status: "Active Seeking",
      source: "user",
    });

    await notify({
      audience: { role: "farmer", districtIds: parsed.data.preferredDistricts },
      type: "marketplace",
      severity: "INFO",
      title: `New Buyer Demand: ${crop.name}`,
      body: `${auth.user.organization || auth.user.name} is seeking ${parsed.data.targetQuantityKg.toLocaleString()} kg at up to Rs. ${parsed.data.maxPricePerKg}/kg.`,
      link: "/farmer/buyers",
    });

    return NextResponse.json(
      { success: true, data: { requirement: created } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/buyer-requirements error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to publish buyer requirement.", error: "Unable to publish buyer requirement." },
      { status: 500 }
    );
  }
}
