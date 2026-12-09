import { describe, expect, it } from "vitest";
import { DiseaseKnowledge } from "@/lib/server/models";

const baseRecord = {
  id: "schema-validation-record",
  cropId: "paddy-bg352",
  cropName: "Paddy",
  diseaseName: "Test disease",
  sinhalaName: "පරීක්ෂණ රෝගය",
  pathogenType: "Fungal",
};

describe("DiseaseKnowledge provenance schema", () => {
  it("requires a source URL and both provenance dates", async () => {
    const record = new DiseaseKnowledge(baseRecord);
    const error = await record.validate().then(
      () => null,
      (validationError: { errors: Record<string, unknown> }) => validationError
    );

    expect(error).not.toBeNull();
    expect(error?.errors.sourceUrl).toBeDefined();
    expect(error?.errors.retrievedAt).toBeDefined();
    expect(error?.errors.asOfDate).toBeDefined();
  });

  it("defaults verified to false for records with provenance", async () => {
    const record = new DiseaseKnowledge({
      ...baseRecord,
      sourceUrl: "https://doa.gov.lk/rrdi_rd_kopuangamaraya_si/",
      retrievedAt: new Date("2026-11-29T00:00:00.000Z"),
      asOfDate: new Date("2026-11-29T00:00:00.000Z"),
    });

    await expect(record.validate()).resolves.toBeUndefined();
    expect(record.verified).toBe(false);
  });
});
