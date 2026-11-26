import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { Types } from "mongoose";

const savedReports: Array<Record<string, unknown>> = [];
const genaiMock = vi.hoisted(() => ({ generateContent: vi.fn() }));

vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn(() => ({ models: { generateContent: genaiMock.generateContent } })),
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
    confidenceScore: 94,
    symptoms: ["Spindle-shaped lesions"],
    preventionMethods: ["Use resistant Bg 352"],
    verifiedTreatments: ["DOA Guideline: Spray Tricyclazole 75% WP under AI guidance."],
    officerContactAdvice: "Visit Agrarian Service Centre.",
    source: "DOA KB",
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
    findConfirmedDiseaseReportForUser: vi.fn(async () => null),
  },
  farmRepo: {
    listByOwner: vi.fn(async () => []),
  },
  referenceRepo: {
    listCrops: vi.fn(async () => []),
    listDistricts: vi.fn(async () => []),
  },
}));

import { POST as detectPost } from "@/app/api/disease-detection/route";
import { POST as confirmPost } from "@/app/api/disease-detection/confirm/route";
import { POST as chatPost } from "@/app/api/disease-detection/chat/route";
import {
  resolveGeminiFallbackModelName,
  resolveGeminiModelName,
} from "@/lib/server/services/diseaseDetectionService";

describe("Phase 8 Gemini @google/genai service and DiseaseReport persistence", () => {
  beforeEach(() => {
    savedReports.length = 0;
    genaiMock.generateContent.mockReset();
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
    delete process.env.GEMINI_FALLBACK_MODEL;
  });

  it("reads GEMINI_MODEL from env and rejects legacy gemini-1.5-* models", () => {
    process.env.GEMINI_MODEL = "gemini-3.8-flash";
    expect(resolveGeminiModelName()).toBe("gemini-3.8-flash");
    expect(resolveGeminiFallbackModelName()).toBe("gemini-3.6-flash");

    process.env.GEMINI_MODEL = "gemini-1.5-flash";
    expect(() => resolveGeminiModelName()).toThrow(/deprecated Gemini 1\.5/i);
    process.env.GEMINI_FALLBACK_MODEL = "gemini-1.5-pro";
    expect(() => resolveGeminiFallbackModelName()).toThrow(/deprecated Gemini 1\.5/i);
  });

  it("uses the configured fallback model after a primary model 503", async () => {
    process.env.GEMINI_API_KEY = "test-api-key";
    process.env.GEMINI_MODEL = "gemini-3.8-flash";
    process.env.GEMINI_FALLBACK_MODEL = "gemini-3.6-flash";
    genaiMock.generateContent
      .mockRejectedValueOnce(Object.assign(new Error("temporary capacity error"), { status: 503 }))
      .mockResolvedValueOnce({
        text: JSON.stringify({
          cropName: "Paddy",
          diseaseName: "Rice Blast (Pyricularia oryzae)",
          pathogenType: "Fungal",
          confidenceScore: 88,
          symptoms: ["Spindle-shaped lesions"],
          aiNotes: "The image shows symptoms consistent with rice blast.",
        }),
      });

    const response = await detectPost(
      new NextRequest("http://localhost:3000/api/disease-detection", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cropId: "paddy-bg352",
          cropName: "Paddy (Bg 352 / Rice)",
          presetDiseaseId: "paddy-blast",
          imageBase64OrUrl: "data:image/jpeg;base64,aGVsbG8=",
        }),
      })
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.diagnosis.isAIPowered).toBe(true);
    expect(genaiMock.generateContent).toHaveBeenCalledTimes(2);
    expect(genaiMock.generateContent.mock.calls[0][0].model).toBe("gemini-3.8-flash");
    expect(genaiMock.generateContent.mock.calls[1][0].model).toBe("gemini-3.6-flash");
  });

  it("returns localized fallback copy instead of raw provider errors when models are unavailable", async () => {
    process.env.GEMINI_API_KEY = "test-api-key";
    process.env.GEMINI_MODEL = "gemini-3.8-flash";
    genaiMock.generateContent
      .mockRejectedValueOnce(Object.assign(new Error("{\\\"status\\\":\\\"UNAVAILABLE\\\"}"), { status: 503 }))
      .mockRejectedValueOnce(Object.assign(new Error("{\\\"status\\\":\\\"UNAVAILABLE\\\"}"), { status: 503 }));

    const response = await detectPost(
      new NextRequest("http://localhost:3000/api/disease-detection", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cropId: "paddy-bg352",
          cropName: "Paddy (Bg 352 / Rice)",
          presetDiseaseId: "paddy-blast",
          imageBase64OrUrl: "data:image/jpeg;base64,aGVsbG8=",
        }),
      })
    );
    const body = await response.json();
    const publicMessage = body.data.diagnosis.aiErrorMessage as string;

    expect(response.status).toBe(200);
    expect(body.data.diagnosis.isAIPowered).toBe(false);
    expect(publicMessage).toContain("temporarily busy");
    expect(publicMessage).not.toContain("UNAVAILABLE");
    expect(publicMessage).not.toContain("503");
  });

  it("returns Offline KB mode with verified treatments and saves a DiseaseReport when no key is set", async () => {
    const res = await detectPost(
      new NextRequest("http://localhost:3000/api/disease-detection", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          cropId: "paddy-bg352",
          cropName: "Paddy (Bg 352 / Rice)",
          presetDiseaseId: "paddy-blast",
          imageBase64OrUrl: "data:image/jpeg;base64,aGVsbG8=",
        }),
      })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.diagnosis.mode).toBe("offline-kb");
    expect(json.data.diagnosis.isAIPowered).toBe(false);
    expect(json.data.diagnosis.verifiedTreatments.length).toBeGreaterThan(0);
    expect(savedReports.length).toBe(1);
    expect(savedReports[0].source).toBe("kb");
  });

  it("allows owner confirmation and blocks disease chat before confirmation", async () => {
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
});
