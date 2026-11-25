import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { Types } from "mongoose";

const savedReports: Array<Record<string, unknown>> = [];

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
import { resolveGeminiModelName } from "@/lib/server/services/diseaseDetectionService";

describe("Phase 8 Gemini @google/genai service and DiseaseReport persistence", () => {
  beforeEach(() => {
    savedReports.length = 0;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
  });

  it("reads GEMINI_MODEL from env and rejects legacy gemini-1.5-* models", () => {
    process.env.GEMINI_MODEL = "gemini-3.8-flash";
    expect(resolveGeminiModelName()).toBe("gemini-3.8-flash");

    process.env.GEMINI_MODEL = "gemini-1.5-flash";
    expect(() => resolveGeminiModelName()).toThrow(/deprecated Gemini 1\.5/i);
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
});
