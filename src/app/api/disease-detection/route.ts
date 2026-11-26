import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { checkRateLimit } from "@/lib/server/rateLimit";
import { farmRepo, intelligenceRepo, referenceRepo } from "@/lib/server/repositories";
import { analyzeCropDisease } from "@/lib/server/services/diseaseDetectionService";

export const dynamic = "force-dynamic";

const diseaseSchema = z.object({
  cropId: z.string().trim().max(80).optional(),
  cropName: z.string().trim().min(1).max(120).optional(),
  districtId: z.string().trim().max(80).optional(),
  presetDiseaseId: z.string().trim().max(80).optional(),
  imageBase64OrUrl: z
    .string()
    .max(3_200_000)
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
  notes: z.string().trim().max(500).optional(),
  language: z.enum(["en", "si", "ta"]).default("en"),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "government", "admin"]);
  if (auth.response) return auth.response;

  try {
    const [knowledge, reports, crops, districts] = await Promise.all([
      intelligenceRepo.listDiseaseKnowledge(),
      intelligenceRepo.listDiseaseReports({}),
      referenceRepo.listCrops(true),
      referenceRepo.listDistricts(true),
    ]);

    const cropMap = new Map(crops.map((c) => [c.id, c]));
    const districtMap = new Map(districts.map((d) => [d.id, d]));

    const myReports = reports
      .filter((r) => String(r.userId) === auth.user.id)
      .slice(0, 15)
      .map((r) => ({
        _id: String(r._id),
        cropId: r.cropId,
        cropName: cropMap.get(r.cropId)?.name ?? r.cropId,
        districtId: r.districtId,
        districtName: districtMap.get(r.districtId)?.name ?? r.districtId,
        diseaseName: r.diseaseName,
        pathogenType: r.pathogenType,
        confidence: r.confidence,
        source: r.source,
        farmerConfirmed: r.farmerConfirmed === true,
        createdAt: r.createdAt,
      }));

    return NextResponse.json({
      success: true,
      data: {
        knowledge,
        myReports,
      },
    });
  } catch (err) {
    console.error("GET /api/disease-detection error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to load disease knowledge base." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiRole(req, ["farmer", "government", "admin"]);
  if (auth.response) return auth.response;

  const limit = checkRateLimit(`disease:user:${auth.user.id}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many disease analysis requests. Wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 3_500_000) {
      return NextResponse.json(
        { success: false, error: "Image request exceeds the 2.5 MB limit." },
        { status: 413 }
      );
    }

    const body = await req.json();
    const parsed = diseaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid image format or crop input." },
        { status: 400 }
      );
    }

    const farms = auth.user.role === "farmer" ? await farmRepo.listByOwner(auth.user.id) : [];
    const primaryFarm = farms[0];
    const resolvedDistrict =
      parsed.data.districtId?.toLowerCase().trim() ||
      primaryFarm?.districtId ||
      (auth.user.district || "unknown").toLowerCase().replace(/\s+/g, "-");

    const diagnosis = await analyzeCropDisease({
      cropId: parsed.data.cropId,
      cropName: parsed.data.cropName,
      districtId: resolvedDistrict,
      imageDataUrl: parsed.data.imageBase64OrUrl,
      presetDiseaseId: parsed.data.presetDiseaseId,
      notes: parsed.data.notes,
      language: parsed.data.language,
    });

    // Save report (never store raw image unless user explicitly opts in)
    const report = await intelligenceRepo.createDiseaseReport({
      userId: new Types.ObjectId(auth.user.id),
      farmId: primaryFarm?._id,
      districtId: resolvedDistrict,
      cropId: parsed.data.cropId || diagnosis.cropId || "unknown",
      diseaseName: diagnosis.diseaseName,
      pathogenType: diagnosis.pathogenType,
      confidence: diagnosis.confidenceScore,
      source: diagnosis.isAIPowered ? "ai" : "kb",
      farmerConfirmed: false,
    });

    diagnosis.reportId = String(report._id);

    return NextResponse.json({
      success: true,
      data: { diagnosis },
      diagnosis,
    });
  } catch (err) {
    console.error("POST /api/disease-detection error:", err);
    return NextResponse.json(
      { success: false, error: "Disease analysis failed. Please retry." },
      { status: 500 }
    );
  }
}
