import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo, userRepo } from "@/lib/server/repositories";
import { directiveInputSchema } from "@/lib/shared/schemas";
import { notify } from "@/lib/server/services/notifyService";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["government", "admin", "farmer"]);
  if (auth.response) return auth.response;

  try {
    const [directives, users] = await Promise.all([
      intelligenceRepo.listDirectives(),
      userRepo.list({}),
    ]);
    const userMap = new Map(users.map((u) => [String(u._id), u]));

    return NextResponse.json({
      success: true,
      data: {
        directives: directives.map((d) => ({
          _id: String(d._id),
          authorName: userMap.get(String(d.authorId))?.name ?? "DOA Officer",
          title: d.title,
          body: d.body,
          targetDistricts: d.targetDistricts,
          targetRoles: d.targetRoles,
          validUntil: d.validUntil,
          createdAt: d.createdAt,
        })),
      },
    });
  } catch (err) {
    console.error("GET /api/directives error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load directives.", error: "Unable to load directives." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json();
    const parsed = directiveInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: parsed.error.issues[0]?.message || "Invalid directive payload.", error: parsed.error.issues[0]?.message || "Invalid directive payload." },
        { status: 400 }
      );
    }

    const directive = await intelligenceRepo.createDirective({
      authorId: new Types.ObjectId(auth.user.id),
      title: parsed.data.title,
      body: parsed.data.body,
      targetDistricts: parsed.data.targetDistricts,
      targetRoles: parsed.data.targetRoles,
      validUntil: new Date(parsed.data.validUntil),
      source: "user",
    });

    let totalRecipients = 0;
    for (const role of parsed.data.targetRoles) {
      const res = await notify({
        audience: { role, districtIds: parsed.data.targetDistricts },
        type: "directive",
        severity: "WARNING",
        title: parsed.data.title,
        body: parsed.data.body,
        link: role === "farmer" ? "/farmer/notifications" : undefined,
        source: "directive",
      });
      totalRecipients += res.recipientCount;
    }

    return NextResponse.json(
      {
        success: true,
        data: { directive, recipientCount: totalRecipients },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/directives error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to publish directive.", error: "Unable to publish directive." },
      { status: 500 }
    );
  }
}
