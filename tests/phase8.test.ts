import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { Types } from "mongoose";

const savedReports: Array<Record<string, unknown>> = [];
const genaiMock = vi.hoisted(() => ({ generateContent: vi.fn() }));
const groqFetchMock = vi.hoisted(() => vi.fn());

vi.mock("@google/genai", () => ({
  GoogleGenAI: class GoogleGenAIMock {
    models = { generateContent: genaiMock.generateContent };
  },
  ThinkingLevel: { LOW: "LOW" },
  Type: { OBJECT: "OBJECT", STRING: "STRING", NUMBER: "NUMBER", ARRAY: "ARRAY" },
}));

const mockKb = [
  {
    id: "paddy-blast",
    cropId: "paddy-bg352",
    cropName: "Paddy (Bg 352 / Rice)",
    diseaseName: "Rice Blast (Pyricularia oryzae)",
    sinhalaName: "වී කොළ පාළුව",
    tamilName: "நெல் குலை நோய்",
    pathogenType: "Fungal",
    confidenceScore: null,
    symptoms: ["Spindle-shaped lesions"],
    symptomsSinhala: [],
    symptomsTamil: [],
    causesAndFavoredConditions: "Verified evidence",
    preventionMethods: ["Use resistant Bg 352"],
    verifiedTreatments: ["DOA guideline evidence"],
    officerContactAdvice: "Visit Agrarian Service Centre.",
    source: "DOA KB",
    sourceUrl: "https://doa.gov.lk/rrdi_rd_kopuangamaraya_si/",
    retrievedAt: new Date("2026-11-29T00:00:00.000Z"),
    asOfDate: new Date("2026-11-29T00:00:00.000Z"),
    verified: false,
  },
  {
    id: "rice-sheath-blight",
    cropId: "paddy-bg352",
    cropName: "Paddy (Rice)",
    cropNameTamil: "நெல்",
    diseaseName: "Rice Sheath Blight (Rhizoctonia solani)",
    sinhalaName: "වී කොපු අංගමාරය",
    tamilName: "நெல் இலையுறை கருகல் நோய்",
    pathogenType: "Fungal",
    confidenceScore: null,
    symptoms: ["Lesions on the leaf sheath near the waterline."],
    symptomsSinhala: ["ජල මට්ටම අසල කොපු මත ලප."],
    symptomsTamil: [],
    causesAndFavoredConditions: "Verified RRDI record.",
    preventionMethods: ["Use clean seed paddy."],
    preventionMethodsSinhala: ["පිරිසිදු බිත්තර වී භාවිතා කරන්න."],
    preventionMethodsTamil: ["சுத்தமான விதை நெல்லைப் பயன்படுத்தவும்."],
    verifiedTreatments: ["Use only the DOA-listed fungicide direction."],
    verifiedTreatmentsSinhala: ["DOA නිර්දේශිත දිලීර නාශක උපදෙස් අනුගමනය කරන්න."],
    verifiedTreatmentsTamil: ["DOA பரிந்துரைத்த வழிகாட்டலைப் பின்பற்றவும்."],
    urgencyLevel: null,
    officerContactAdvice: "Confirm with a local Agricultural Instructor.",
    source: "Sri Lanka Department of Agriculture — RRDI",
    sourceUrl: "https://doa.gov.lk/rrdi_rd_kopuangamaraya_si/",
    retrievedAt: new Date("2026-11-29T00:00:00.000Z"),
    asOfDate: new Date("2026-11-29T00:00:00.000Z"),
    verified: true,
  },
];

vi.mock("@/lib/server/auth", () => ({
  requireApiRole: vi.fn(async () => ({
    user: {
      id: "65f000000000000000000001",
      email: "farmer@agrismart.lk",
      role: "farmer" as const,
      name: "Kumara",
      phone: "0771112233",
      district: "Anuradhapura",
      language: "en" as const,
      active: true,
    },
  })),
}));

import { requireApiRole } from "@/lib/server/auth";
import { intelligenceRepo } from "@/lib/server/repositories";

vi.mock("@/lib/server/repositories", () => ({
  intelligenceRepo: {
    listDiseaseKnowledge: vi.fn(async () => mockKb),
    listDiseaseReports: vi.fn(async () => savedReports),
    createDiseaseReport: vi.fn(async (doc: Record<string, unknown>) => {
      const created = { _id: new Types.ObjectId(), createdAt: new Date(), ...doc };
      savedReports.push(created);
      return created;
    }),
    confirmDiseaseReport: vi.fn(async () => ({ farmerConfirmed: true })),
    verifyDiseaseReport: vi.fn(async (_reportId: string, _userId: string, outcome: "confirmed" | "rejected" | "inconclusive") => ({
      _id: new Types.ObjectId("65f000000000000000000002"),
      screeningScore: 91,
      expertOutcome: outcome,
      modelVersion: "gemini-test-model",
      expertVerifiedAt: new Date("2026-12-01T00:00:00.000Z"),
    })),
    findConfirmedDiseaseReportForUser: vi.fn(async () => null),
  },
  farmRepo: { listByOwner: vi.fn(async () => []) },
  referenceRepo: {
    listCrops: vi.fn(async () => []),
    listDistricts: vi.fn(async () => []),
  },
}));

vi.stubGlobal("fetch", groqFetchMock);

import { GET as detectGet, POST as detectPost } from "@/app/api/disease-detection/route";
import { POST as confirmPost } from "@/app/api/disease-detection/confirm/route";
import { POST as chatPost } from "@/app/api/disease-detection/chat/route";
import { POST as verifyPost } from "@/app/api/disease-reports/verify/route";
import {
  answerDiseaseQuestion,
  PROVISIONAL_UNCERTAIN_THRESHOLD,
  resolveGeminiFallbackModelName,
  resolveGeminiModelName,
  resolveGroqModelName,
} from "@/lib/server/services/diseaseDetectionService";

const modelPrediction = {
  cropName: "Rice",
  diseaseName: "Rice Blast",
  sinhalaDiseaseName: "වී කොළ පාළුව",
  pathogenType: "Fungal",
  screeningScore: 91,
  topPredictions: [{ cropName: "Rice", diseaseName: "Rice Blast", screeningScore: 91 }],
  symptoms: ["Spindle-shaped lesions"],
  aiNotes: "Preliminary visual screening only; confirm with an Agricultural Instructor.",
};

const sheathBlightPrediction = {
  cropName: "Rice",
  diseaseName: "Sheath Blight",
  sinhalaDiseaseName: "වී කොපු අංගමාරය",
  pathogenType: "Fungal",
  screeningScore: 25,
  topPredictions: [{ cropName: "Rice", diseaseName: "Sheath Blight", screeningScore: 25 }],
  symptoms: ["කොපු මත ලප පෙනේ."],
  aiNotes: "මෙය මූලික රූප පරීක්ෂාවකි; කෘෂිකර්ම උපදේශකවරයෙකුගෙන් තහවුරු කරගන්න.",
};

function detectionRequest(language: "en" | "si" | "ta" = "en") {
  return new NextRequest("http://localhost:3000/api/disease-detection", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ imageBase64OrUrl: "data:image/jpeg;base64,aGVsbG8=", language }),
  });
}

describe("Phase 8 Gemini-first disease recognition with Groq fallback", () => {
  it("uses the explicitly provisional 65-point uncertainty threshold", () => {
    expect(PROVISIONAL_UNCERTAIN_THRESHOLD).toBe(65);
  });

  beforeEach(() => {
    savedReports.length = 0;
    groqFetchMock.mockReset();
    groqFetchMock.mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(modelPrediction) } }] }), { status: 200 }));
    genaiMock.generateContent.mockReset();
    genaiMock.generateContent.mockResolvedValue({ text: JSON.stringify(modelPrediction) });
    process.env.GEMINI_API_KEY = "test-api-key";
    delete process.env.GROQ_API_KEY;
    delete process.env.GEMINI_MODEL;
    delete process.env.GEMINI_FALLBACK_MODEL;
  });

  it("keeps provenance and strips guidance from unverified records", async () => {
    const response = await detectGet(new NextRequest("http://localhost:3000/api/disease-detection"));
    const { knowledge } = (await response.json()).data;
    const unverified = knowledge.find((entry: { id: string }) => entry.id === "paddy-blast");
    const verified = knowledge.find((entry: { id: string }) => entry.id === "rice-sheath-blight");

    expect(response.status).toBe(200);
    expect(unverified.verified).toBe(false);
    expect(unverified.sourceUrl).toBe("https://doa.gov.lk/rrdi_rd_kopuangamaraya_si/");
    expect(unverified.retrievedAt).toBe("2026-11-29T00:00:00.000Z");
    expect(unverified.asOfDate).toBe("2026-11-29T00:00:00.000Z");
    expect(unverified.confidenceScore).toBeNull();
    expect(unverified.verifiedTreatments).toEqual([]);
    expect(verified.verified).toBe(true);
    expect(verified.verifiedTreatments).toEqual(mockKb[1].verifiedTreatments);
  });

  it("does not use disease knowledge without complete verification provenance", async () => {
    const response = await detectPost(detectionRequest());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.diagnosis.provider).toBe("gemini");
    expect(body.data.diagnosis.modelName).toBe("gemini-3.8-flash");
    expect(body.data.diagnosis.predictedClass).toBe("rice_blast");
    expect(body.data.diagnosis.knowledgeMatchStatus).toBe("unavailable");
    expect(body.data.diagnosis.uncertain).toBe(true);
    expect(body.data.diagnosis.verifiedTreatments).toEqual([]);
    expect(body.data.diagnosis.topPredictions).toHaveLength(1);
    expect(body.data.diagnosis.screeningScoreType).toBe("provisional_operational_score");
    expect(body.data.diagnosis.confidenceScore).toBe(body.data.diagnosis.screeningScore);
    expect(genaiMock.generateContent).toHaveBeenCalledTimes(1);
    expect(genaiMock.generateContent.mock.calls[0][0].contents[0].parts[1].inlineData.data).toBe("aGVsbG8=");
    expect(savedReports[0].cropId).toBe("unverified");
    expect(savedReports[0].predictedClass).toBe("rice_blast");
  });

  it("falls back to Groq when Gemini returns a busy response", async () => {
    process.env.GROQ_API_KEY = "test-groq-key";
    genaiMock.generateContent.mockRejectedValueOnce(Object.assign(new Error("busy"), { status: 503 }));
    const response = await detectPost(detectionRequest());
    const diagnosis = (await response.json()).data.diagnosis;

    expect(response.status).toBe(200);
    expect(diagnosis.provider).toBe("groq");
    expect(diagnosis.knowledgeMatchStatus).toBe("unavailable");
    expect(diagnosis.verifiedTreatments).toEqual([]);
    expect(groqFetchMock).toHaveBeenCalledTimes(2);
    expect(groqFetchMock.mock.calls[0][0]).toContain("api.groq.com");
    const groqRequest = JSON.parse(groqFetchMock.mock.calls[0][1].body as string);
    expect(groqRequest.response_format.type).toBe("json_schema");
    expect(groqRequest.response_format.json_schema.strict).toBe(true);
    expect(groqRequest.response_format.json_schema.schema.required).toContain("screeningScore");
    const agentRequest = JSON.parse(groqFetchMock.mock.calls[1][1].body as string);
    expect(agentRequest.tool_choice).toBe("required");
    expect(agentRequest.tools[0].function.name).toBe("retrieve_verified_disease_knowledge");
  });

  it("does not call Groq when Gemini succeeds", async () => {
    const response = await detectPost(detectionRequest());
    const diagnosis = (await response.json()).data.diagnosis;
    expect(response.status).toBe(200);
    expect(diagnosis.provider).toBe("gemini");
    expect(groqFetchMock).not.toHaveBeenCalled();
  });

  it("marks scores below the provisional cutoff uncertain and withholds instructions", async () => {
    process.env.GROQ_API_KEY = "test-groq-key";
    genaiMock.generateContent.mockRejectedValueOnce(new Error("Gemini unavailable"));
    groqFetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(sheathBlightPrediction) } }] }), { status: 200 }));
    const response = await detectPost(detectionRequest());
    const diagnosis = (await response.json()).data.diagnosis;

    expect(response.status).toBe(200);
    expect(diagnosis.provider).toBe("groq");
    expect(diagnosis.diseaseName).toContain("Sheath Blight");
    expect(diagnosis.sinhalaName).toBe("වී කොපු අංගමාරය");
    expect(diagnosis.knowledgeMatchStatus).toBe("available");
    expect(diagnosis.screeningScore).toBe(25);
    expect(diagnosis.uncertain).toBe(true);
    expect(diagnosis.localizedTreatmentSteps).toEqual([]);
    expect(diagnosis.localizedPreventionSteps).toEqual([]);
  });

  it("runs verified retrieval as an agent tool and returns disease details in the selected language", async () => {
    process.env.GROQ_API_KEY = "test-groq-key";
    genaiMock.generateContent.mockResolvedValueOnce({ text: JSON.stringify({ ...sheathBlightPrediction, screeningScore: 75 }) });
    groqFetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ choices: [{ message: { tool_calls: [{ id: "retrieve-1", function: { name: "retrieve_verified_disease_knowledge", arguments: JSON.stringify({ cropName: "Rice", diseaseName: "Sheath Blight" }) } }] } }] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ diseaseName: "வீ கொப்பு அங்கமாரி", cropName: "நெல்", symptoms: ["நீர் மட்டத்திற்கு அருகிலுள்ள இலை உறையில் புள்ளிகள்."], explanation: "இது ஆரம்பகட்ட காட்சிப் பரிசோதனை.", treatmentSteps: ["DOA வழிகாட்டலைப் பின்பற்றவும்."], preventionSteps: ["சுத்தமான விதை நெல்லைப் பயன்படுத்தவும்."], officerAdvice: "உள்ளூர் விவசாயப் பயிற்றுவிப்பாளரிடம் உறுதிப்படுத்தவும்." }) } }] }), { status: 200 }));

    const response = await detectPost(detectionRequest("ta"));
    const diagnosis = (await response.json()).data.diagnosis;

    expect(response.status).toBe(200);
    expect(diagnosis.localizedDiseaseName).toBe("நெல் இலையுறை கருகல் நோய்");
    expect(diagnosis.localizedCropName).toBe("நெல்");
    expect(diagnosis.localizedSymptoms[0]).toContain("இலை உறையில்");
    expect(diagnosis.localizedTreatmentSteps).toHaveLength(1);
    expect(diagnosis.localizedGuidanceVerified).toBe(true);
    expect(groqFetchMock).toHaveBeenCalledTimes(2);
    const agentRequest = JSON.parse(groqFetchMock.mock.calls[0][1].body as string);
    expect(agentRequest.messages[0].content).toContain("Tamil");
  });

  it("uses stored Tamil disease and care translations when the language agent is unavailable", async () => {
    process.env.GROQ_API_KEY = "test-groq-key";
    genaiMock.generateContent.mockRejectedValueOnce(new Error("Gemini unavailable"));
    groqFetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ ...sheathBlightPrediction, screeningScore: 75 }) } }] }), { status: 200 }));
    const response = await detectPost(detectionRequest("ta"));
    const diagnosis = (await response.json()).data.diagnosis;

    expect(response.status).toBe(200);
    expect(diagnosis.localizedDiseaseName).toBe("நெல் இலையுறை கருகல் நோய்");
    expect(diagnosis.localizedCropName).toBe("நெல்");
    expect(diagnosis.localizedTreatmentSteps).toEqual(mockKb[1].verifiedTreatmentsTamil);
    expect(diagnosis.localizedGuidanceVerified).toBe(true);
  });

  it("returns a safe service-unavailable response when both providers fail", async () => {
    process.env.GROQ_API_KEY = "test-groq-key";
    genaiMock.generateContent.mockRejectedValueOnce(Object.assign(new Error("busy"), { status: 503 }));
    groqFetchMock.mockResolvedValueOnce(new Response("provider secret details", { status: 503 }));
    const response = await detectPost(detectionRequest());
    const body = await response.json();
    expect(response.status).toBe(503);
    expect(body.error).toContain("recognition is unavailable");
    expect(body.error).not.toContain("provider secret details");
    expect(savedReports).toHaveLength(0);
  });

  it("keeps ambiguous model classes uncertain and unverified", async () => {
    const ambiguous = {
      ...modelPrediction,
      cropName: "Unknown crop",
      diseaseName: "Angular Leaf Spot",
      screeningScore: 94,
      topPredictions: [{ cropName: null, diseaseName: "Angular Leaf Spot", screeningScore: 94 }],
    };
    genaiMock.generateContent.mockResolvedValueOnce({ text: JSON.stringify(ambiguous) });
    const response = await detectPost(detectionRequest());
    const diagnosis = (await response.json()).data.diagnosis;
    expect(diagnosis.uncertain).toBe(true);
    expect(diagnosis.knowledgeMatchStatus).toBe("unavailable");
    expect(diagnosis.verifiedTreatments).toEqual([]);
  });

  it("reads GEMINI_MODEL and rejects legacy model IDs", () => {
    process.env.GEMINI_MODEL = "gemini-3.8-flash";
    expect(resolveGeminiModelName()).toBe("gemini-3.8-flash");
    expect(resolveGeminiFallbackModelName()).toBe("gemini-3.6-flash");
    process.env.GEMINI_MODEL = "gemini-1.5-flash";
    expect(() => resolveGeminiModelName()).toThrow(/deprecated Gemini 1\.5/i);
    process.env.GEMINI_FALLBACK_MODEL = "gemini-1.5-pro";
    expect(() => resolveGeminiFallbackModelName()).toThrow(/deprecated Gemini 1\.5/i);
    expect(resolveGroqModelName()).toBe("qwen/qwen3.8-27b");
  });

  it("sends the structured screening and verified evidence to Gemini for questions", async () => {
    process.env.GEMINI_API_KEY = "test-api-key";
    genaiMock.generateContent.mockResolvedValueOnce({ text: JSON.stringify({ answer: "Use the verified guidance shown." }) });
    const result = await answerDiseaseQuestion({
      question: "What should I do?",
      entry: mockKb[1] as never,
      language: "en",
      prediction: {
        modelName: "EfficientNet-B0",
        predictedClass: "leafblast_rice",
        cropName: "Paddy (Rice)",
        diseaseName: "Rice Blast",
        screeningScore: 91,
        screeningScoreType: "provisional_operational_score",
        healthStatus: "diseased",
      },
    });
    expect(result.aiFailed).toBe(false);
    expect(genaiMock.generateContent.mock.calls[0][0].contents).toContain("leafblast_rice");
    expect(genaiMock.generateContent.mock.calls[0][0].contents).toContain("Verified knowledge-base evidence");
  });

  it("localizes disease chat fallback when Gemini is unavailable", async () => {
    process.env.GEMINI_API_KEY = "test-api-key";
    genaiMock.generateContent.mockRejectedValueOnce(Object.assign(new Error("unavailable"), { status: 503 }));
    genaiMock.generateContent.mockRejectedValueOnce(Object.assign(new Error("unavailable"), { status: 503 }));
    const result = await answerDiseaseQuestion({
      question: "What should I do?",
      entry: mockKb[1] as never,
      language: "si",
    });
    expect(result.aiFailed).toBe(true);
    expect(result.answer).toContain("තහවුරු කළ");
  });

  it("preserves owner confirmation and blocks chat before confirmation", async () => {
    const confirmation = await confirmPost(new NextRequest("http://localhost/api/disease-detection/confirm", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ reportId: "65f000000000000000000002" }),
    }));
    expect(confirmation.status).toBe(200);
    expect((await confirmation.json()).data.farmerConfirmed).toBe(true);

    const chat = await chatPost(new NextRequest("http://localhost/api/disease-detection/chat", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ reportId: "65f000000000000000000002", knowledgeEntryId: "paddy-blast", question: "What should I do?", language: "en" }),
    }));
    expect(chat.status).toBe(403);
  });

  it("records expert outcomes and logs screening score with model version", async () => {
    vi.mocked(requireApiRole).mockResolvedValueOnce({ user: {
      id: "65f000000000000000000003", email: "officer@agrismart.lk", role: "government", name: "Officer",
      phone: "0770000000", district: "Anuradhapura", language: "en", active: true,
    } });
    const log = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const response = await verifyPost(new NextRequest("http://localhost/api/disease-reports/verify", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ reportId: "65f000000000000000000002", expertOutcome: "confirmed" }),
    }));
    expect(response.status).toBe(200);
    expect(intelligenceRepo.verifyDiseaseReport).toHaveBeenCalledWith("65f000000000000000000002", "65f000000000000000000003", "confirmed");
    expect(JSON.parse(String(log.mock.calls[0][0]))).toMatchObject({
      event: "disease_screening.expert_verified", screeningScore: 91,
      expertOutcome: "confirmed", modelVersion: "gemini-test-model",
    });
    log.mockRestore();
  });
});
