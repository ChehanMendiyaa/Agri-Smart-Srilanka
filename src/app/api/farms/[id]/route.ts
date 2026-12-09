import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/auth";
import { farmRepo, referenceRepo } from "@/lib/server/repositories";
import { farmInputSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["farmer", "government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const farm = await farmRepo.getById(id);
    if (!farm) {
      return NextResponse.json({ success: false, code: "ERR_NOT_FOUND", message: "Farm not found.", error: "Farm not found." }, { status: 404 });
    }
    if (auth.user.role === "farmer" && String(farm.ownerId) !== auth.user.id) {
      return NextResponse.json({ success: false, code: "ERR_FORBIDDEN", message: "Forbidden.", error: "Forbidden." }, { status: 403 });
    }

    return NextResponse.json({ success: true, data: { farm } });
  } catch (err) {
    console.error("GET /api/farms/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load farm.", error: "Unable to load farm." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = farmInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false, code: "ERR_INVALID_INPUT", message: "Invalid farm update payload.",
          error: "Invalid farm update payload.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updates = { ...parsed.data };
    if (updates.districtId) {
      const dist = await referenceRepo.getDistrictById(updates.districtId);
      if (!dist) {
        return NextResponse.json(
          { success: false, code: "ERR_INVALID_INPUT", message: "Unknown district.", error: "Unknown district." },
          { status: 400 }
        );
      }
      updates.districtId = dist.id;
    }

    const updated = await farmRepo.updateOwned(id, auth.user.id, updates);
    if (!updated) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Farm not found or access denied.", error: "Farm not found or access denied." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: { farm: updated } });
  } catch (err) {
    console.error("PATCH /api/farms/[id] error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update farm.", error: "Unable to update farm." },
      { status: 500 }
    );
  }
}
