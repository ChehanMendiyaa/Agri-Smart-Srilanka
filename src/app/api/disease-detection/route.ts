import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { requireApiRole } from "@/lib/server/auth";
import { checkRateLimit } from "@/lib/server/rateLimit";
import { farmRepo, intelligenceRepo, referenceRepo } from "@/lib/server/repositories";
import { analyzeCropDisease, DiseaseProvidersUnavailableError } from "@/lib/server/services/diseaseDetectionService";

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
        cropName: cropMap.get(r.cropId)?.name ?? r.predictedCrop ?? r.cropId,
        districtId: r.districtId,
        districtName: districtMap.get(r.districtId)?.name ?? r.districtId,
        diseaseName: r.diseaseName,
        pathogenType: r.pathogenType,
        screeningScore: r.screeningScore ?? r.confidence ?? 0,
        /** @deprecated Use screeningScore. */
        confidence: r.screeningScore ?? r.confidence ?? 0,
        source: r.source,
        farmerConfirmed: r.farmerConfirmed === true,
        createdAt: r.createdAt,
      }));

    const safeKnowledge = knowledge.map((entry) => {
      const verified = Boolean(
        entry.verified === true && entry.source && entry.sourceUrl && entry.retrievedAt && entry.asOfDate
      );
      return {
        id: entry.id,
        cropId: entry.cropId,
        cropName: entry.cropName,
        cropNameTamil: entry.cropNameTamil,
        diseaseName: entry.diseaseName,
        sinhalaName: entry.sinhalaName,
        tamilName: entry.tamilName,
        pathogenType: entry.pathogenType,
        confidenceScore: verified ? entry.confidenceScore : null,
        symptoms: entry.symptoms,
        symptomsSinhala: entry.symptomsSinhala,
        symptomsTamil: entry.symptomsTamil,
        causesAndFavoredConditions: entry.causesAndFavoredConditions,
        urgencyLevel: entry.urgencyLevel,
        officerContactAdvice: entry.officerContactAdvice,
        sampleImage: entry.sampleImage,
        source: entry.source ?? null,
        sourceUrl: entry.sourceUrl ?? null,
        retrievedAt: entry.retrievedAt ?? null,
        asOfDate: entry.asOfDate ?? null,
        verified,
        preventionMethods: verified ? entry.preventionMethods : [],
        preventionMethodsSinhala: verified ? entry.preventionMethodsSinhala : [],
        preventionMethodsTamil: verified ? entry.preventionMethodsTamil : [],
        verifiedTreatments: verified ? entry.verifiedTreatments : [],
        verifiedTreatmentsSinhala: verified ? entry.verifiedTreatmentsSinhala : [],
        verifiedTreatmentsTamil: verified ? entry.verifiedTreatmentsTamil : [],
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        knowledge: safeKnowledge,
        myReports,
      },
    });
  } catch (err) {
    console.error("GET /api/disease-detection error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Unable to load disease knowledge base.", error: "Unable to load disease knowledge base." },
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
      { success: false, code: "ERR_RATE_LIMITED", message: "Too many disease analysis requests. Wait a few minutes.", error: "Too many disease analysis requests. Wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 3_500_000) {
      return NextResponse.json(
        { success: false, code: "ERR_PAYLOAD_TOO_LARGE", message: "Image request exceeds the 2.5 MB limit.", error: "Image request exceeds the 2.5 MB limit." },
        { status: 413 }
      );
    }

    const body = await req.json();
    const parsed = diseaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, code: "ERR_INVALID_INPUT", message: "Invalid image format or crop input.", error: "Invalid image format or crop input." },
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
      districtId: resolvedDistrict,
      imageDataUrl: parsed.data.imageBase64OrUrl,
      language: parsed.data.language,
    });

    // Save report (never store raw image unless user explicitly opts in)
    const report = await intelligenceRepo.createDiseaseReport({
      userId: new Types.ObjectId(auth.user.id),
      farmId: primaryFarm?._id,
      districtId: resolvedDistrict,
      cropId: diagnosis.cropId || "unverified",
      predictedCrop: diagnosis.cropName,
      diseaseName: diagnosis.diseaseName,
      pathogenType: diagnosis.pathogenType,
      screeningScore: diagnosis.screeningScore,
      /** @deprecated Use screeningScore. */
      confidence: diagnosis.screeningScore,
      source: diagnosis.isAIPowered ? "ai" : "kb",
      modelName: diagnosis.modelName,
      predictedClass: diagnosis.predictedClass,
      healthStatus: diagnosis.healthStatus,
      screeningScoreType: diagnosis.screeningScoreType,
      confidenceType: "uncalibrated_model_score",
      modelVersion: diagnosis.modelVersion,
      topPredictions: diagnosis.topPredictions.map(({ className, screeningScore }) => ({ className, screeningScore, /** @deprecated Use screeningScore. */ confidence: screeningScore })),
      knowledgeEntryId: diagnosis.knowledgeEntryId,
      farmerConfirmed: false,
    });

    diagnosis.reportId = String(report._id);
    // Keep the old response names for existing clients while marking them deprecated.
    const legacyDiagnosis = {
      ...diagnosis,
      /** @deprecated Use screeningScore. */ confidenceScore: diagnosis.screeningScore,
      /** @deprecated Use screeningScoreType. */ confidenceType: "uncalibrated_model_score" as const,
      topPredictions: diagnosis.topPredictions.map((item) => ({ ...item, /** @deprecated Use screeningScore. */ confidence: item.screeningScore / 100 })),
    };

    return NextResponse.json({
      success: true,
      data: { diagnosis: legacyDiagnosis },
      diagnosis: legacyDiagnosis,
    });
  } catch (err) {
    if (err instanceof DiseaseProvidersUnavailableError) {
      return NextResponse.json(
        { success: false, code: "ERR_SERVICE_UNAVAILABLE", message: "Disease image recognition is unavailable. Check the Gemini or Groq server configuration and try again.", error: "Disease image recognition is unavailable. Check the Gemini or Groq server configuration and try again." },
        { status: 503 }
      );
    }
    console.error("POST /api/disease-detection error:", err);
    return NextResponse.json(
      { success: false, code: "ERR_SERVER_ERROR", message: "Disease analysis failed. Please retry.", error: "Disease analysis failed. Please retry." },
      { status: 500 }
    );
  }
}
