import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo } from "@/lib/server/repositories";
import { diseaseKnowledgeUpdateSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = diseaseKnowledgeUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Disease knowledge updates must include valid source URL and provenance dates.", error: "Disease knowledge updates must include valid source URL and provenance dates." },
        { status: 400 }
      );
    }

    const { verifiedBy, ...data } = parsed.data;
    const record = await intelligenceRepo.updateDiseaseKnowledge(id, {
      ...data,
      verifiedBy: verifiedBy ? new Types.ObjectId(verifiedBy) : undefined,
    });
    if (!record) {
      return NextResponse.json(
        { success: false, code: "ERR_NOT_FOUND", message: "Disease knowledge record not found.", error: "Disease knowledge record not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: { record } });
  } catch (error) {
    console.error("PATCH /api/admin/disease-knowledge/[id] error:", error);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to update disease knowledge record.", error: "Unable to update disease knowledge record." },
      { status: 500 }
    );
  }
}
