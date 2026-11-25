import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { findDiseaseInKnowledgeBase } from "../data/demoDiseaseKnowledge";

const diagnosisSchema = z.object({
  diseaseName: z.string().trim().min(1).max(120),
  pathogenType: z.enum(["Fungal", "Bacterial", "Viral", "Nematode", "Physiological", "Pest Infestation", "Unknown"]),
  confidenceScore: z.number().min(0).max(99),
  symptoms: z.array(z.string().trim().min(1).max(240)).max(8),
  explanation: z.string().trim().min(1).max(1200),
  uncertaintyWarning: z.string().trim().min(1).max(500),
});

export interface DiseaseDiagnosisResponse {
  cropName: string;
  diseaseName: string;
  sinhalaName: string;
  tamilName: string;
  pathogenType: string;
  confidenceScore: number;
  isAIPowered: boolean;
  symptoms: string[];
  explanation: string;
  recommendedActions: string[];
  preventionMethods: string[];
  verifiedTreatments: string[];
  uncertaintyWarning: string;
  officerContactAdvice: string;
  analysisDate: string;
}

const unknownResult = (cropName: string, reason: string): DiseaseDiagnosisResponse => ({
  cropName,
  diseaseName: "Unable to identify reliably",
  sinhalaName: "තහවුරු කළ නොහැක",
  tamilName: "நம்பகமாக அடையாளம் காண முடியவில்லை",
  pathogenType: "Unknown",
  confidenceScore: 0,
  isAIPowered: false,
  symptoms: [],
  explanation: reason,
  recommendedActions: [
    "Take clear photos of both healthy and affected plant parts.",
    "Avoid applying pesticides until the cause is confirmed.",
  ],
  preventionMethods: [],
  verifiedTreatments: [],
  uncertaintyWarning: "Unable to identify this disease reliably. Please consult an agricultural officer.",
  officerContactAdvice: "Bring a plant sample and photographs to your local agricultural officer for assessment.",
  analysisDate: new Date().toISOString(),
});

export async function analyzeCropDiseaseImage(
  cropName: string,
  imageDataUrl?: string,
  notes?: string
): Promise<DiseaseDiagnosisResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !imageDataUrl) {
    return unknownResult(cropName, "Image analysis is unavailable in demo mode. No diagnosis was generated.");
  }

  const match = imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match || imageDataUrl.length > 4_000_000) {
    return unknownResult(cropName, "The image format or size is unsupported. Please upload a JPG, PNG or WebP image under 3 MB.");
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
    });
    const prompt = `Assess this crop photograph as a preliminary visual screening assistant. Crop selected by user: ${cropName}. Farmer notes (unverified): ${(notes || "None").slice(0, 500)}.
Do not claim to be a government officer or provide a confirmed diagnosis. Do not recommend pesticides, chemical products, dosages, or treatments. If the image is unclear, symptoms are ambiguous, or the plant cannot be identified, set diseaseName to "Unable to identify reliably" and confidenceScore to 0. Return only JSON with: diseaseName, pathogenType (Fungal, Bacterial, Viral, Nematode, Physiological, Pest Infestation, or Unknown), confidenceScore (0-99), symptoms (short observations only), explanation, uncertaintyWarning.`;

    const result = await model.generateContent([
      prompt,
      { inlineData: { mimeType: match[1], data: match[2] } },
    ]);
    const parsedJson = JSON.parse(result.response.text());
    const parsed = diagnosisSchema.safeParse(parsedJson);
    if (!parsed.success || parsed.data.diseaseName.toLowerCase().includes("unable to identify")) {
      return unknownResult(cropName, "The image analysis could not identify a disease with enough certainty.");
    }

    const exactKnowledge = parsed.data.confidenceScore >= 70
      ? findDiseaseInKnowledgeBase(parsed.data.diseaseName)
      : undefined;
    const isExactMatch = exactKnowledge &&
      exactKnowledge.diseaseName.toLowerCase() === parsed.data.diseaseName.toLowerCase() &&
      exactKnowledge.cropName.toLowerCase().includes(cropName.toLowerCase());

    return {
      cropName,
      diseaseName: parsed.data.diseaseName,
      sinhalaName: isExactMatch ? exactKnowledge.sinhalaName : "නිලධාරියෙකුගෙන් තහවුරු කරගන්න",
      tamilName: isExactMatch ? exactKnowledge.tamilName : "அதிகாரி உறுதிப்படுத்த வேண்டும்",
      pathogenType: parsed.data.pathogenType,
      confidenceScore: parsed.data.confidenceScore,
      isAIPowered: true,
      symptoms: parsed.data.symptoms,
      explanation: parsed.data.explanation,
      recommendedActions: [
        "Treat this as a preliminary observation, not a confirmed diagnosis.",
        "Consult an agricultural officer before taking treatment action.",
      ],
      preventionMethods: [],
      // Treatment directions remain empty until linked to reviewed, current official guidance.
      verifiedTreatments: [],
      uncertaintyWarning: `${parsed.data.uncertaintyWarning} A field inspection is needed to confirm this result.`,
      officerContactAdvice: "Show the image and plant sample to your local agricultural officer for confirmation.",
      analysisDate: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Crop image analysis failed.", error);
    return unknownResult(cropName, "Image analysis failed. No disease identification was returned.");
  }
}
