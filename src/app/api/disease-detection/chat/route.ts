import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { checkRateLimit } from "@/lib/server/rateLimit";
import { intelligenceRepo } from "@/lib/server/repositories";
import { answerDiseaseQuestion } from "@/lib/server/services/diseaseDetectionService";

export const dynamic = "force-dynamic";
const schema = z.object({
  reportId: z.string().trim().regex(/^[a-f\d]{24}$/i),
  knowledgeEntryId: z.string().trim().min(1).max(120),
  question: z.string().trim().min(2).max(500),
  language: z.enum(["en", "si", "ta"]).default("en"),
});

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer"]);
  if (auth.response) return auth.response;
  const limit = checkRateLimit(`disease-chat:${auth.user.id}`, 20, 10 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ success: false, error: "Too many questions. Please wait a little." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } });
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid question." }, { status: 400 });
    const report = await intelligenceRepo.findConfirmedDiseaseReportForUser(parsed.data.reportId, auth.user.id);
    if (!report) return NextResponse.json({ success: false, error: "Confirm your diagnosis before asking questions." }, { status: 403 });
    const entry = (await intelligenceRepo.listDiseaseKnowledge()).find((item) => item.id === parsed.data.knowledgeEntryId);
    if (!entry || entry.cropId !== report.cropId || itemDisease(entry.diseaseName) !== itemDisease(report.diseaseName)) {
      return NextResponse.json({ success: false, error: "Verified disease record does not match this report." }, { status: 404 });
    }
    const answer = await answerDiseaseQuestion({ question: parsed.data.question, entry, language: parsed.data.language });
    return NextResponse.json({ success: true, data: answer });
  } catch {
    return NextResponse.json({ success: false, error: "Could not answer that question." }, { status: 500 });
  }
}

function itemDisease(value: string) {
  return value.split("(")[0].toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
