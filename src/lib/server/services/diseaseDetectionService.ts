import "server-only";
import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";
import { intelligenceRepo } from "@/lib/server/repositories";
import type { IDiseaseKnowledgeDoc } from "@/lib/server/models";
import type { DiseaseDiagnosisResponse } from "@/lib/shared/diseaseTypes";
import type { Language } from "@/lib/i18n/translations";
import { TRANSLATIONS } from "@/lib/i18n/translations";

const CONFIDENCE_THRESHOLD = 65;

const geminiJsonSchema = z.object({
  diseaseName: z.string().trim().min(1).max(160),
  pathogenType: z.enum([
    "Fungal",
    "Bacterial",
    "Viral",
    "Nematode",
    "Physiological",
    "Pest Infestation",
    "Unknown",
  ]),
  confidenceScore: z.number().min(0).max(100),
  symptoms: z.array(z.string().trim().min(1).max(240)).max(8),
  aiNotes: z.string().trim().min(1).max(1200),
});

export function resolveGeminiModelName(): string {
  const configured = process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
  if (configured.toLowerCase().startsWith("gemini-1.5")) {
    throw new Error("Unsupported deprecated Gemini 1.5 model configured in GEMINI_MODEL.");
  }
  return configured;
}

export function resolveGeminiFallbackModelName(): string {
  const configured = process.env.GEMINI_FALLBACK_MODEL?.trim() || "gemini-3.6-flash";
  if (configured.toLowerCase().startsWith("gemini-1.5")) {
    throw new Error("Unsupported deprecated Gemini 1.5 model configured in GEMINI_FALLBACK_MODEL.");
  }
  return configured;
}

function getGeminiHttpStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null || !("status" in error)) return undefined;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" ? status : undefined;
}

function getPublicAiFailureMessage(error: unknown, language: Language): string {
  const copy = TRANSLATIONS[language].disease;
  const status = getGeminiHttpStatus(error);
  if (status === 503 || status === 502 || status === 504) return copy.aiBusyNote;
  if (status === 429) return copy.aiRateLimitNote;
  if (
    status === 400 || status === 401 || status === 403 || status === 404 ||
    (error instanceof Error && /GEMINI_(?:FALLBACK_)?MODEL/.test(error.message))
  ) {
    return copy.aiConfigurationNote;
  }
  return copy.aiUnavailableNote;
}

export function matchKnowledgeEntry(
  entries: IDiseaseKnowledgeDoc[],
  cropIdOrName: string,
  diseaseName?: string
): IDiseaseKnowledgeDoc | undefined {
  const normCrop = cropIdOrName.toLowerCase().trim();
  const normDisease = (diseaseName || "").toLowerCase().trim();

  if (normDisease) {
    const exact = entries.find(
      (e) =>
        e.diseaseName.toLowerCase().includes(normDisease) ||
        normDisease.includes(e.diseaseName.toLowerCase().split("(")[0].trim())
    );
    if (exact) return exact;
  }

  return entries.find(
    (e) =>
      e.cropId.toLowerCase() === normCrop ||
      e.cropName.toLowerCase().includes(normCrop) ||
      normCrop.includes(e.cropName.toLowerCase().split("(")[0].trim())
  );
}

function buildOfflineResponse(params: {
  cropId: string;
  cropName: string;
  districtId: string;
  kbEntry?: IDiseaseKnowledgeDoc;
  aiFailed?: boolean;
  aiErrorMessage?: string;
  language?: Language;
}): DiseaseDiagnosisResponse {
  const { cropId, cropName, districtId, kbEntry, aiFailed, aiErrorMessage } = params;
  const copy = TRANSLATIONS[params.language || "en"].disease;

  if (!kbEntry) {
    return {
      cropId,
      cropName,
      districtId,
      diseaseName: "Uncertain — no matching knowledge base record",
      sinhalaName: "නිලධාරියෙකුගෙන් තහවුරු කරගන්න",
      tamilName: "அதிகாரி உறுதிப்படுத்த வேண்டும்",
      pathogenType: "Unknown",
      confidenceScore: 0,
      uncertain: true,
      mode: "offline-kb",
      isAIPowered: false,
      aiFailed,
      aiErrorMessage,
      symptoms: [],
      aiNotes: `${aiFailed ? copy.aiUnavailableNote : copy.offlineReferenceNote} ${copy.noKnowledgeEntry}`,
      preventionMethods: [
        "Isolate visibly symptomatic plants and avoid overhead irrigation.",
      ],
      verifiedTreatments: [],
      uncertaintyWarning: copy.uncertainWarning,
      officerContactAdvice: copy.officerContactLine,
      kbSource: "No matching KB rule",
      analysisDate: new Date().toISOString(),
    };
  }

  return {
    cropId,
    cropName: kbEntry.cropName || cropName,
    districtId,
    diseaseName: kbEntry.diseaseName,
    sinhalaName: kbEntry.sinhalaName,
    tamilName: kbEntry.tamilName,
    pathogenType: kbEntry.pathogenType,
    confidenceScore: kbEntry.confidenceScore,
    uncertain: true,
    mode: "offline-kb",
    isAIPowered: false,
    aiFailed,
    aiErrorMessage,
    symptoms: kbEntry.symptoms,
    aiNotes: aiFailed ? copy.aiUnavailableNote : copy.offlineReferenceNote,
    preventionMethods: kbEntry.preventionMethods,
    verifiedTreatments: kbEntry.verifiedTreatments,
    uncertaintyWarning: copy.offlineReferenceNote,
    officerContactAdvice: kbEntry.officerContactAdvice || copy.officerContactLine,
    kbSource: kbEntry.source || "DOA Verified Knowledge Base",
    analysisDate: new Date().toISOString(),
  };
}

export async function analyzeCropDisease(params: {
  cropId: string;
  cropName: string;
  districtId: string;
  imageDataUrl?: string;
  presetDiseaseId?: string;
  notes?: string;
  language?: Language;
}): Promise<DiseaseDiagnosisResponse> {
  const kbEntries = await intelligenceRepo.listDiseaseKnowledge();
  const presetEntry = params.presetDiseaseId
    ? kbEntries.find((e) => e.id === params.presetDiseaseId)
    : undefined;
  const fallbackEntry = presetEntry || matchKnowledgeEntry(kbEntries, params.cropId || params.cropName);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || !params.imageDataUrl) {
    return buildOfflineResponse({
      cropId: params.cropId,
      cropName: params.cropName,
      districtId: params.districtId,
      kbEntry: fallbackEntry,
      aiFailed: false,
      language: params.language,
    });
  }

  const match = params.imageDataUrl.match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/
  );
  if (!match) {
    throw new Error("Unsupported image format. Upload JPEG, PNG, or WebP.");
  }

  try {
    const modelName = resolveGeminiModelName();
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        retryOptions: {
          attempts: 3,
          initialDelay: 0.5,
          maxDelay: 2,
          expBase: 2,
          jitter: 1,
          httpStatusCodes: [408, 429, 500, 502, 503, 504],
        },
      },
    });
    const contents = [
      {
        role: "user" as const,
        parts: [
          {
            text: `You are a preliminary crop pathology screening assistant for Sri Lankan agriculture.
Selected crop: ${params.cropName}. Farmer notes (preserve as user input; do not translate or alter): ${(params.notes || "None").slice(0, 400)}.
Write symptoms and aiNotes in ${params.language === "si" ? "Sinhala" : params.language === "ta" ? "Tamil suitable for Sri Lankan users" : "English"}. Keep diseaseName in standard English so it can be matched to the verified knowledge base. Keep pathogenType as one of the required English enum values. Preserve scientific names and standardized technical terms where appropriate.
Inspect the uploaded leaf/plant photo carefully.
Do NOT recommend pesticides, fungicides, chemical doses, or treatments.
If the photo is blurry, not a plant, or symptoms are unclear, return diseaseName="Uncertain" and confidenceScore=0.`,
          },
          {
            inlineData: {
              mimeType: match[1],
              data: match[2],
            },
          },
        ],
      },
    ];
    const config = {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          diseaseName: { type: Type.STRING },
          pathogenType: { type: Type.STRING },
          confidenceScore: { type: Type.NUMBER },
          symptoms: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          aiNotes: { type: Type.STRING },
        },
        required: ["diseaseName", "pathogenType", "confidenceScore", "symptoms", "aiNotes"],
      },
    };

    let response;
    try {
      response = await ai.models.generateContent({ model: modelName, contents, config });
    } catch (primaryError) {
      if (getGeminiHttpStatus(primaryError) !== 503) throw primaryError;
      const fallbackModelName = resolveGeminiFallbackModelName();
      if (fallbackModelName === modelName) throw primaryError;
      console.info("Gemini primary model returned 503; trying configured fallback model.", {
        primaryModel: modelName,
        fallbackModel: fallbackModelName,
      });
      response = await ai.models.generateContent({ model: fallbackModelName, contents, config });
    }

    const rawText = response.text || "";
    const parsed = geminiJsonSchema.safeParse(JSON.parse(rawText));
    if (!parsed.success) {
      throw new Error("Invalid structured response from Gemini.");
    }

    const aiData = parsed.data;
    const isLowConfidence =
      aiData.confidenceScore < CONFIDENCE_THRESHOLD ||
      aiData.diseaseName.toLowerCase().includes("uncertain") ||
      aiData.diseaseName.toLowerCase().includes("unable");

    // Cross-check against verified KB — treatments & translations come ONLY from KB!
    const matchedKb = !isLowConfidence
      ? matchKnowledgeEntry(kbEntries, params.cropId || params.cropName, aiData.diseaseName)
      : undefined;

    return {
      cropId: params.cropId,
      cropName: params.cropName,
      districtId: params.districtId,
      diseaseName: matchedKb ? matchedKb.diseaseName : aiData.diseaseName,
      sinhalaName: matchedKb ? matchedKb.sinhalaName : "නිලධාරියෙකුගෙන් තහවුරු කරගන්න",
      tamilName: matchedKb ? matchedKb.tamilName : "அதிகாரி உறுதிப்படுத்த வேண்டும்",
      pathogenType: matchedKb ? matchedKb.pathogenType : aiData.pathogenType,
      confidenceScore: Math.round(aiData.confidenceScore),
      uncertain: isLowConfidence,
      mode: "ai",
      isAIPowered: true,
      symptoms: aiData.symptoms,
      aiNotes: aiData.aiNotes,
      preventionMethods: matchedKb ? matchedKb.preventionMethods : [],
      verifiedTreatments: matchedKb ? matchedKb.verifiedTreatments : [],
      uncertaintyWarning: isLowConfidence
        ? TRANSLATIONS[params.language || "en"].disease.uncertainWarning
        : matchedKb
          ? TRANSLATIONS[params.language || "en"].disease.matchedKbWarning
          : TRANSLATIONS[params.language || "en"].disease.noTreatmentWarning,
      officerContactAdvice:
        matchedKb?.officerContactAdvice ||
        TRANSLATIONS[params.language || "en"].disease.officerContactLine,
      kbSource: matchedKb ? matchedKb.source : "No verified DOA treatment match",
      analysisDate: new Date().toISOString(),
    };
  } catch (err) {
    const language = params.language || "en";
    console.warn("Gemini disease detection fallback triggered:", {
      model: process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash",
      status: getGeminiHttpStatus(err),
      error: err instanceof Error ? err.message : "Unknown Gemini error",
    });
    return buildOfflineResponse({
      cropId: params.cropId,
      cropName: params.cropName,
      districtId: params.districtId,
      kbEntry: fallbackEntry,
      aiFailed: true,
      aiErrorMessage: getPublicAiFailureMessage(err, language),
      language,
    });
  }
}
