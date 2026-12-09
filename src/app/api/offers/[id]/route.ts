import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { cultivationRepo, marketplaceRepo } from "@/lib/server/repositories";
import { notify } from "@/lib/server/services/notifyService";

export const dynamic = "force-dynamic";

const actionSchema = z.object({
  action: z.enum(["accept", "reject", "withdraw", "counter"]),
  quantityKg: z.number().positive().max(5_000_000).optional(),
  pricePerKg: z.number().positive().max(100_000).optional(),
  message: z.string().trim().max(500).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["farmer", "buyer"]);
  if (auth.response) return auth.response;

  try {
    const offer = await marketplaceRepo.getOfferById(id);
    if (!offer) {
      return NextResponse.json({ success: false, code: "ERR_NOT_FOUND", message: "Offer not found.", error: "Offer not found." }, { status: 404 });
    }

    const isSender = String(offer.fromUserId) === auth.user.id;
    const isRecipient = String(offer.toUserId) === auth.user.id;
    if (!isSender && !isRecipient) {
      return NextResponse.json({ success: false, code: "ERR_FORBIDDEN", message: "Forbidden.", error: "Forbidden." }, { status: 403 });
    }

    if (offer.status !== "pending") {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: `Offer is already ${offer.status}.`, error: `Offer is already ${offer.status}.` },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid offer action.", error: "Invalid offer action." },
        { status: 400 }
      );
    }

    const { action, quantityKg, pricePerKg, message } = parsed.data;

    if (action === "withdraw") {
      if (!isSender) {
        return NextResponse.json(
          { success: false, code: "ERR_FORBIDDEN", message: "Only the offer sender can withdraw.", error: "Only the offer sender can withdraw." },
          { status: 403 }
        );
      }
      const updated = await marketplaceRepo.updateOffer(id, { status: "withdrawn" });
      await notify({
        audience: { userId: String(offer.toUserId) },
        type: "marketplace",
        title: "Offer Withdrawn",
        body: `${auth.user.name} withdrew their offer of ${offer.quantityKg.toLocaleString()} kg.`,
      });
      return NextResponse.json({ success: true, data: { offer: updated } });
    }

    if (!isRecipient) {
      return NextResponse.json(
        { success: false, code: "ERR_FORBIDDEN", message: "Only the offer recipient can accept, reject, or counter.", error: "Only the offer recipient can accept, reject, or counter." },
        { status: 403 }
      );
    }

    if (action === "reject") {
      const updated = await marketplaceRepo.updateOffer(id, { status: "rejected" });
      await notify({
        audience: { userId: String(offer.fromUserId) },
        type: "marketplace",
        severity: "WARNING",
        title: "Offer Declined",
        body: `${auth.user.name} declined your offer for ${offer.quantityKg.toLocaleString()} kg at Rs. ${offer.pricePerKg}/kg.`,
      });
      return NextResponse.json({ success: true, data: { offer: updated } });
    }

    if (action === "counter") {
      const nextQty = quantityKg ?? offer.quantityKg;
      const nextPrice = pricePerKg ?? offer.pricePerKg;
      const updated = await marketplaceRepo.updateOffer(id, {
        fromUserId: offer.toUserId,
        toUserId: offer.fromUserId,
        quantityKg: nextQty,
        pricePerKg: nextPrice,
        message: message ?? `Counter offer: ${nextQty} kg at Rs. ${nextPrice}/kg`,
        status: "pending",
      });
      await notify({
        audience: { userId: String(offer.fromUserId) },
        type: "marketplace",
        title: "Counter Offer Received",
        body: `${auth.user.name} countered with ${nextQty.toLocaleString()} kg at Rs. ${nextPrice}/kg.`,
      });
      return NextResponse.json({ success: true, data: { offer: updated } });
    }

    // action === "accept"
    let buyerId = offer.fromUserId;
    let farmerId = offer.toUserId;
    let deliveryDate = new Date(Date.now() + 14 * 86400_000);
    let grade: string | undefined;

    if (offer.listingId) {
      const listing = await marketplaceRepo.getHarvestListingById(String(offer.listingId));
      if (!listing || listing.status === "Withdrawn" || listing.status === "Sold Out") {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "Harvest listing is no longer available.", error: "Harvest listing is no longer available." },
          { status: 400 }
        );
      }
      if (offer.quantityKg > listing.remainingKg + 0.01) {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "Listing does not have enough remaining quantity.", error: "Listing does not have enough remaining quantity." },
          { status: 400 }
        );
      }

      const nextRemaining = Math.max(0, Math.round((listing.remainingKg - offer.quantityKg) * 100) / 100);
      await marketplaceRepo.updateHarvestListing(String(listing._id), {
        remainingKg: nextRemaining,
        status: nextRemaining === 0 ? "Sold Out" : "Available",
      });

      const cultivation = await cultivationRepo.getById(String(listing.cultivationId));
      if (cultivation) {
        const nextContracted = cultivation.contractedKg + offer.quantityKg;
        await cultivationRepo.updateOwned(String(cultivation._id), String(cultivation.ownerId), {
          contractedKg: nextContracted,
          status:
            nextContracted >= cultivation.expectedYieldKg ? "Contracted" : "Partly Contracted",
        });
      }

      buyerId = offer.fromUserId;
      farmerId = listing.ownerId;
      deliveryDate = listing.expectedDate;
      grade = listing.grade;
    } else if (offer.requirementId) {
      const reqDoc = await marketplaceRepo.getBuyerRequirementById(String(offer.requirementId));
      if (!reqDoc || reqDoc.status === "Closed") {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "Buyer requirement is closed.", error: "Buyer requirement is closed." },
          { status: 400 }
        );
      }

      const nextFulfilled = reqDoc.fulfilledKg + offer.quantityKg;
      await marketplaceRepo.updateBuyerRequirement(String(reqDoc._id), {
        fulfilledKg: nextFulfilled,
        status:
          nextFulfilled >= reqDoc.targetQuantityKg ? "Closed" : "Partially Fulfilled",
      });

      farmerId = offer.fromUserId;
      buyerId = reqDoc.buyerId;
      deliveryDate = reqDoc.deadline;
      grade = reqDoc.quality;
    }

    const updatedOffer = await marketplaceRepo.updateOffer(id, { status: "accepted" });
    const order = await marketplaceRepo.createOrder({
      offerId: offer._id,
      listingId: offer.listingId,
      requirementId: offer.requirementId,
      buyerId,
      farmerId,
      cropId: offer.cropId,
      quantityKg: offer.quantityKg,
      pricePerKg: offer.pricePerKg,
      deliveryDate,
      grade,
      status: "Confirmed",
      source: "user",
    });

    await notify({
      audience: { userId: String(offer.fromUserId) },
      type: "marketplace",
      severity: "INFO",
      title: "Offer Accepted — Order Confirmed",
      body: `${auth.user.organization || auth.user.name} accepted ${offer.quantityKg.toLocaleString()} kg at Rs. ${offer.pricePerKg}/kg.`,
      link: String(offer.fromUserId) === String(buyerId) ? "/buyer/orders" : "/farmer/harvest",
    });

    return NextResponse.json({
      success: true,
      data: { offer: updatedOffer, order },
    });
  } catch (err) {
    console.error("PATCH /api/offers/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to process offer action.", error: "Unable to process offer action." },
      { status: 500 }
    );
  }
}
