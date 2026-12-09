import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { marketplaceRepo } from "@/lib/server/repositories";
import { buyerRequirementStatusSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  status: buyerRequirementStatusSchema.optional(),
  maxPricePerKg: z.number().positive().max(100_000).optional(),
  targetQuantityKg: z.number().positive().max(5_000_000).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["buyer"]);
  if (auth.response) return auth.response;

  try {
    const existing = await marketplaceRepo.getBuyerRequirementById(id);
    if (!existing || String(existing.buyerId) !== auth.user.id) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Requirement not found.", error: "Requirement not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid requirement update.", error: "Invalid requirement update." },
        { status: 400 }
      );
    }

    const updated = await marketplaceRepo.updateBuyerRequirement(id, parsed.data);
    return NextResponse.json({ success: true, data: { requirement: updated } });
  } catch (err) {
    console.error("PATCH /api/buyer-requirements/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update requirement.", error: "Unable to update requirement." },
      { status: 500 }
    );
  }
}
