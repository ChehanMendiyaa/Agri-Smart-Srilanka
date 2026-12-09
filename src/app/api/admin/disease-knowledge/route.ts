import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo } from "@/lib/server/repositories";
import { diseaseKnowledgeInputSchema } from "@/lib/shared/schemas";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["admin"]);
  if (auth.response) return auth.response;

  try {
    const body = await req.json().catch(() => null);
    const parsed = diseaseKnowledgeInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Disease knowledge must include valid source URL and provenance dates.", error: "Disease knowledge must include valid source URL and provenance dates." },
        { status: 400 }
      );
    }

    const { verifiedBy, ...data } = parsed.data;
    const record = await intelligenceRepo.createDiseaseKnowledge({
      ...data,
      verifiedBy: verifiedBy ? new Types.ObjectId(verifiedBy) : undefined,
    });
    return NextResponse.json({ success: true, data: { record } }, { status: 201 });
  } catch (error) {
    const duplicate =
      error && typeof error === "object" && "code" in error && error.code === 11000;
    if (!duplicate) console.error("POST /api/admin/disease-knowledge error:", error);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: duplicate ? "A disease knowledge record with this ID already exists." : "Unable to create disease knowledge record.", error: duplicate ? "A disease knowledge record with this ID already exists." : "Unable to create disease knowledge record." },
      { status: duplicate ? 409 : 500 }
    );
  }
}
