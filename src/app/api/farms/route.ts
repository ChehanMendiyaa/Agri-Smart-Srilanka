import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireApiRole } from "@/lib/server/auth";
import { farmRepo, referenceRepo } from "@/lib/server/repositories";
import { farmInputSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const districtId = searchParams.get("districtId") || undefined;

    const farms =
      auth.user.role === "farmer"
        ? await farmRepo.listByOwner(auth.user.id)
        : await farmRepo.listAll(districtId ? { districtId } : undefined);

    return NextResponse.json({
      success: true,
      data: { farms },
    });
  } catch (err) {
    console.error("GET /api/farms error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load farms.", error: "Unable to load farms." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = farmInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false, code: "ERR_INVALID_INPUT", message: "Invalid farm details.",
          error: "Invalid farm details.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const district = await referenceRepo.getDistrictById(parsed.data.districtId);
    if (!district) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Selected district was not found.", error: "Selected district was not found." },
        { status: 400 }
      );
    }

    const created = await farmRepo.create({
      ...parsed.data,
      districtId: district.id,
      ownerId: new Types.ObjectId(auth.user.id),
      source: "user",
    });

    return NextResponse.json(
      { success: true, data: { farm: created } },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/farms error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to create farm.", error: "Unable to create farm." },
      { status: 500 }
    );
  }
}
