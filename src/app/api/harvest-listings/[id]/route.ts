import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { marketplaceRepo } from "@/lib/server/repositories";
import { harvestGradeSchema, harvestListingStatusSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  askingPricePerKg: z.number().positive().max(100_000).optional(),
  quantityKg: z.number().positive().max(1_000_000).optional(),
  grade: harvestGradeSchema.optional(),
  status: harvestListingStatusSchema.optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;

  try {
    const listing = await marketplaceRepo.getHarvestListingById(id);
    if (!listing || String(listing.ownerId) !== auth.user.id) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Harvest listing not found.", error: "Harvest listing not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid listing update payload.", error: "Invalid listing update payload." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = { ...parsed.data };
    if (typeof parsed.data.quantityKg === "number") {
      const contracted = listing.quantityKg - listing.remainingKg;
      if (parsed.data.quantityKg < contracted) {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: `Quantity cannot be below already contracted ${contracted} kg.`, error: `Quantity cannot be below already contracted ${contracted} kg.` },
          { status: 400 }
        );
      }
      updates.remainingKg = parsed.data.quantityKg - contracted;
    }

    const updated = await marketplaceRepo.updateHarvestListing(id, updates);
    return NextResponse.json({ success: true, data: { listing: updated } });
  } catch (err) {
    console.error("PATCH /api/harvest-listings/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update listing.", error: "Unable to update listing." },
      { status: 500 }
    );
  }
}
