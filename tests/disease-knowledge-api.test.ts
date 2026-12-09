import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const repoMocks = vi.hoisted(() => ({
  createDiseaseKnowledge: vi.fn(async (record: Record<string, unknown>) => record),
  updateDiseaseKnowledge: vi.fn(async (_id: string, record: Record<string, unknown>) => record),
}));

vi.mock("@/lib/server/auth", () => ({
  requireApiRole: vi.fn(async () => ({
    user: { id: "65f000000000000000000001", role: "admin" as const },
  })),
}));

vi.mock("@/lib/server/repositories", () => ({
  intelligenceRepo: repoMocks,
}));

import { POST } from "@/app/api/admin/disease-knowledge/route";
import { PATCH } from "@/app/api/admin/disease-knowledge/[id]/route";

const validRecord = {
  id: "test-disease-record",
  cropId: "paddy-bg352",
  cropName: "Paddy",
  diseaseName: "Test disease",
  sinhalaName: "පරීක්ෂණ රෝගය",
  tamilName: null,
  pathogenType: "Fungal",
  source: "Sri Lanka Department of Agriculture — RRDI",
  sourceUrl: "https://doa.gov.lk/rrdi_rd_kopuangamaraya_si/",
  retrievedAt: "2026-11-29T00:00:00.000Z",
  asOfDate: "2026-11-29T00:00:00.000Z",
};

describe("disease knowledge provenance API validation", () => {
  it("rejects creation when sourceUrl is missing", async () => {
    const { sourceUrl: _omitted, ...payload } = validRecord;
    const response = await POST(
      new NextRequest("http://localhost:3000/api/admin/disease-knowledge", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
    );

    expect(response.status).toBe(400);
    expect(repoMocks.createDiseaseKnowledge).not.toHaveBeenCalled();
  });

  it("rejects updates when a required provenance date is missing", async () => {
    const { asOfDate: _omitted, ...payload } = validRecord;
    const response = await PATCH(
      new NextRequest("http://localhost:3000/api/admin/disease-knowledge/test-disease-record", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      }),
      { params: Promise.resolve({ id: "test-disease-record" }) }
    );

    expect(response.status).toBe(400);
    expect(repoMocks.updateDiseaseKnowledge).not.toHaveBeenCalled();
  });

  it("creates a record when all required provenance is provided", async () => {
    const response = await POST(
      new NextRequest("http://localhost:3000/api/admin/disease-knowledge", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validRecord),
      })
    );

    expect(response.status).toBe(201);
    expect(repoMocks.createDiseaseKnowledge).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceUrl: validRecord.sourceUrl,
        retrievedAt: new Date(validRecord.retrievedAt),
        asOfDate: new Date(validRecord.asOfDate),
        verified: false,
      })
    );
  });
});
