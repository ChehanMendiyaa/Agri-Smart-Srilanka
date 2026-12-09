import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { marketplaceRepo, referenceRepo, userRepo } from "@/lib/server/repositories";
import { notify } from "@/lib/server/services/notifyService";

export const dynamic = "force-dynamic";

const createOfferSchema = z
  .object({
    listingId: z.string().trim().min(1).optional(),
    requirementId: z.string().trim().min(1).optional(),
    quantityKg: z.number().positive().max(5_000_000),
    pricePerKg: z.number().positive().max(100_000),
    message: z.string().trim().max(500).optional(),
  })
  .refine((v) => Boolean(v.listingId || v.requirementId), {
    message: "Either listingId or requirementId is required.",
  });

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "buyer", "admin", "government"]);
  if (auth.response) return auth.response;

  try {
    const [offers, crops, users] = await Promise.all([
      marketplaceRepo.listOffersForUser(auth.user.id),
      referenceRepo.listCrops(true),
      userRepo.list({}),
    ]);

    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const userMap = new Map(users.map((u) => [String(u._id), u]));

    const enriched = offers.map((o) => {
      const fromUser = userMap.get(String(o.fromUserId));
      const toUser = userMap.get(String(o.toUserId));
      return {
        _id: String(o._id),
        listingId: o.listingId ? String(o.listingId) : undefined,
        requirementId: o.requirementId ? String(o.requirementId) : undefined,
        fromUserId: String(o.fromUserId),
        fromUserName: fromUser?.organization || fromUser?.name || "User",
        toUserId: String(o.toUserId),
        toUserName: toUser?.organization || toUser?.name || "User",
        cropId: o.cropId,
        cropName: cropMap.get(o.cropId)?.name ?? o.cropId,
        quantityKg: o.quantityKg,
        pricePerKg: o.pricePerKg,
        message: o.message,
        status: o.status,
        createdAt: o.createdAt,
        isIncoming: String(o.toUserId) === auth.user.id,
      };
    });

    return NextResponse.json({ success: true, data: { offers: enriched } });
  } catch (err) {
    console.error("GET /api/offers error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load offers.", error: "Unable to load offers." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "buyer"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = createOfferSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: parsed.error.issues[0]?.message || "Invalid offer details.", error: parsed.error.issues[0]?.message || "Invalid offer details." },
        { status: 400 }
      );
    }

    const { listingId, requirementId, quantityKg, pricePerKg, message } = parsed.data;

    if (listingId) {
      if (auth.user.role !== "buyer") {
        return NextResponse.json(
          { success: false, code: "ERR_FORBIDDEN", message: "Only buyers can place offers on harvest listings.", error: "Only buyers can place offers on harvest listings." },
          { status: 403 }
        );
      }
      const listing = await marketplaceRepo.getHarvestListingById(listingId);
      if (!listing || listing.status === "Withdrawn" || listing.status === "Sold Out") {
        return NextResponse.json(
          { success: false, code: "ERR_NOT_FOUND", message: "Harvest listing is no longer available.", error: "Harvest listing is no longer available." },
          { status: 404 }
        );
      }
      if (quantityKg > listing.remainingKg + 0.01) {
        return NextResponse.json(
          {
            success: false, code: "ERR_INVALID_INPUT", message: `Offer quantity exceeds available ${listing.remainingKg} kg remaining.`,
            error: `Offer quantity exceeds available ${listing.remainingKg} kg remaining.`,
          },
          { status: 400 }
        );
      }

      const offer = await marketplaceRepo.createOffer({
        listingId: new Types.ObjectId(listingId),
        fromUserId: new Types.ObjectId(auth.user.id),
        toUserId: listing.ownerId,
        cropId: listing.cropId,
        quantityKg,
        pricePerKg,
        message,
        status: "pending",
        source: "user",
      });

      if (listing.status === "Available") {
        await marketplaceRepo.updateHarvestListing(listingId, { status: "Under Negotiation" });
      }

      await notify({
        audience: { userId: String(listing.ownerId) },
        type: "marketplace",
        severity: "INFO",
        title: "New Purchase Offer Received",
        body: `${auth.user.organization || auth.user.name} offered Rs. ${pricePerKg}/kg for ${quantityKg.toLocaleString()} kg.`,
        link: "/farmer/harvest",
      });

      return NextResponse.json({ success: true, data: { offer } }, { status: 201 });
    }

    if (requirementId) {
      if (auth.user.role !== "farmer") {
        return NextResponse.json(
          { success: false, code: "ERR_FORBIDDEN", message: "Only farmers can submit offers on buyer requirements.", error: "Only farmers can submit offers on buyer requirements." },
          { status: 403 }
        );
      }
      const requirement = await marketplaceRepo.getBuyerRequirementById(requirementId);
      if (!requirement || requirement.status === "Closed") {
        return NextResponse.json(
          { success: false, code: "ERR_NOT_FOUND", message: "Buyer requirement is closed or unavailable.", error: "Buyer requirement is closed or unavailable." },
          { status: 404 }
        );
      }

      const offer = await marketplaceRepo.createOffer({
        requirementId: new Types.ObjectId(requirementId),
        fromUserId: new Types.ObjectId(auth.user.id),
        toUserId: requirement.buyerId,
        cropId: requirement.cropId,
        quantityKg,
        pricePerKg,
        message,
        status: "pending",
        source: "user",
      });

      await notify({
        audience: { userId: String(requirement.buyerId) },
        type: "marketplace",
        severity: "INFO",
        title: "New Grower Supply Offer",
        body: `${auth.user.name} offered ${quantityKg.toLocaleString()} kg at Rs. ${pricePerKg}/kg.`,
        link: "/buyer/requirements",
      });

      return NextResponse.json({ success: true, data: { offer } }, { status: 201 });
    }

    return NextResponse.json({ success: false, code: "ERR_INVALID_INPUT", message: "Invalid offer target.", error: "Invalid offer target." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/offers error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to submit offer.", error: "Unable to submit offer." },
      { status: 500 }
    );
  }
}
