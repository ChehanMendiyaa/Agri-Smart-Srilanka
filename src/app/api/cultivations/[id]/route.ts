import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { cultivationRepo, farmRepo } from "@/lib/server/repositories";
import { cultivationStatusSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  acres: z.number().positive().max(10000).optional(),
  plantedDate: z.string().trim().min(4).optional(),
  expectedHarvestDate: z.string().trim().min(4).optional(),
  expectedYieldKg: z.number().nonnegative().optional(),
  status: cultivationStatusSchema.optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;

  try {
    const existing = await cultivationRepo.getById(id);
    if (!existing || String(existing.ownerId) !== auth.user.id) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Cultivation not found.", error: "Cultivation not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid cultivation update.", error: "Invalid cultivation update." },
        { status: 400 }
      );
    }

    const nextPlanted = parsed.data.plantedDate
      ? new Date(parsed.data.plantedDate)
      : existing.plantedDate;
    const nextHarvest = parsed.data.expectedHarvestDate
      ? new Date(parsed.data.expectedHarvestDate)
      : existing.expectedHarvestDate;

    if (nextPlanted.getTime() > nextHarvest.getTime()) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Planted date must be before expected harvest date.", error: "Planted date must be before expected harvest date." },
        { status: 400 }
      );
    }

    if (typeof parsed.data.acres === "number") {
      const farm = await farmRepo.getById(String(existing.farmId));
      if (farm) {
        const siblings = await cultivationRepo.listByFarm(String(existing.farmId));
        const otherAcres = siblings
          .filter((c) => String(c._id) !== String(existing._id) && c.status !== "Harvested")
          .reduce((sum, c) => sum + c.acres, 0);
        if (otherAcres + parsed.data.acres > farm.landSizeAcres + 0.0001) {
          return NextResponse.json(
            { success: false, code: "ERR_INVALID_INPUT", message: "Updated acreage exceeds farm total land size.", error: "Updated acreage exceeds farm total land size." },
            { status: 400 }
          );
        }
      }
    }

    const updated = await cultivationRepo.updateOwned(id, auth.user.id, {
      ...(typeof parsed.data.acres === "number" ? { acres: parsed.data.acres } : {}),
      ...(parsed.data.plantedDate ? { plantedDate: nextPlanted } : {}),
      ...(parsed.data.expectedHarvestDate ? { expectedHarvestDate: nextHarvest } : {}),
      ...(typeof parsed.data.expectedYieldKg === "number"
        ? { expectedYieldKg: Math.round(parsed.data.expectedYieldKg) }
        : {}),
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
    });

    return NextResponse.json({ success: true, data: { cultivation: updated } });
  } catch (err) {
    console.error("PATCH /api/cultivations/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update cultivation.", error: "Unable to update cultivation." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;

  try {
    const deleted = await cultivationRepo.removeOwned(id, auth.user.id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Cultivation not found.", error: "Cultivation not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (err) {
    console.error("DELETE /api/cultivations/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to delete cultivation.", error: "Unable to delete cultivation." },
      { status: 500 }
    );
  }
}
