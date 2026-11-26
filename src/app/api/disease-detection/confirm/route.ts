import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";
const schema = z.object({ reportId: z.string().trim().regex(/^[a-f\d]{24}$/i) });

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid confirmation request." }, { status: 400 });
    const report = await intelligenceRepo.confirmDiseaseReport(parsed.data.reportId, auth.user.id);
    if (!report) return NextResponse.json({ success: false, error: "Diagnosis report not found." }, { status: 404 });
    return NextResponse.json({ success: true, data: { farmerConfirmed: true } });
  } catch {
    return NextResponse.json({ success: false, error: "Could not confirm diagnosis." }, { status: 500 });
  }
}
