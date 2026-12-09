import { describe, it, expect, vi, beforeEach } from "vitest";
import { Types } from "mongoose";

// In-memory store keyed by model name -> map of natural-key JSON -> doc
const store = new Map<string, Map<string, Record<string, unknown>>>();

function getCollection(name: string): Map<string, Record<string, unknown>> {
  let col = store.get(name);
  if (!col) {
    col = new Map();
    store.set(name, col);
  }
  return col;
}

function stableFilterKey(filter: Record<string, unknown>): string {
  const normalized: Record<string, unknown> = {};
  for (const k of Object.keys(filter).sort()) {
    const v = filter[k];
    normalized[k] = v instanceof Date ? v.toISOString() : v;
  }
  return JSON.stringify(normalized);
}

function makeMockModel(name: string) {
  return {
    async updateOne(
      filter: Record<string, unknown>,
      update: { $set?: Record<string, unknown> }
    ) {
      const col = getCollection(name);
      const key = stableFilterKey(filter);
      const existing = col.get(key) || { _id: new Types.ObjectId() };
      col.set(key, { ...existing, ...(update.$set || {}), ...filter });
      return { acknowledged: true };
    },
    async findOneAndUpdate(
      filter: Record<string, unknown>,
      update: { $set?: Record<string, unknown> }
    ) {
      const col = getCollection(name);
      const key = stableFilterKey(filter);
      const existing = col.get(key) || { _id: new Types.ObjectId() };
      const doc = { ...existing, ...(update.$set || {}), ...filter };
      col.set(key, doc);
      return doc;
    },
    async findOne(filter: Record<string, unknown>) {
      const col = getCollection(name);
      for (const doc of Array.from(col.values())) {
        if (Object.entries(filter).every(([k, v]) => String(doc[k]) === String(v))) {
          return doc;
        }
      }
      return null;
    },
    async bulkWrite(
      ops: { updateOne: { filter: Record<string, unknown>; update: { $set?: Record<string, unknown> } } }[]
    ) {
      const col = getCollection(name);
      for (const op of ops) {
        const key = stableFilterKey(op.updateOne.filter);
        const existing = col.get(key) || { _id: new Types.ObjectId() };
        col.set(key, { ...existing, ...(op.updateOne.update.$set || {}), ...op.updateOne.filter });
      }
      return { ok: 1 };
    },
    async countDocuments() {
      return getCollection(name).size;
    },
  };
}

vi.mock("@/lib/server/models", () => ({
  User: makeMockModel("User"),
  Farm: makeMockModel("Farm"),
  Cultivation: makeMockModel("Cultivation"),
  HarvestListing: makeMockModel("HarvestListing"),
  BuyerRequirement: makeMockModel("BuyerRequirement"),
  Order: makeMockModel("Order"),
  DiseaseReport: makeMockModel("DiseaseReport"),
  DiseaseKnowledge: makeMockModel("DiseaseKnowledge"),
  Notification: makeMockModel("Notification"),
  Directive: makeMockModel("Directive"),
  Market: makeMockModel("Market"),
  MarketPrice: makeMockModel("MarketPrice"),
  District: makeMockModel("District"),
  Crop: makeMockModel("Crop"),
}));

import { runSeed } from "@/lib/server/seed/seedService";
import { SEED_MARKETS, buildSeedMarketPrices } from "@/lib/server/seed/seedData";

describe("Phase 1 seed idempotency & reference datasets", () => {
  beforeEach(() => {
    store.clear();
  });

  it("includes Kandy and Meegoda markets with short codes and multi-day price history", () => {
    const codes = SEED_MARKETS.map((m) => m.code);
    expect(codes).toContain("DAMBULLA");
    expect(codes).toContain("KANDY");
    expect(codes).toContain("MEEGODA");

    const prices = buildSeedMarketPrices();
    expect(prices.some((p) => p.marketId === "kandy")).toBe(true);
    expect(prices.some((p) => p.marketId === "meegoda")).toBe(true);
    expect(prices.every((p) => p.source === "demo")).toBe(true);
  });

  it("produces identical collection counts when runSeed is executed twice in a row", async () => {
    const first = await runSeed({ includeDemoUsers: true });
    const second = await runSeed({ includeDemoUsers: true });

    expect(first.counts.districts).toBe(25);
    expect(first.counts.crops).toBe(14);
    expect(first.counts.markets).toBe(6);
    expect(first.counts.users).toBe(4);
    expect(first.counts.farms).toBe(6);
    expect(second.counts).toEqual(first.counts);

    const diseaseKnowledge = Array.from(getCollection("DiseaseKnowledge").values());
    expect(diseaseKnowledge).toHaveLength(1);
    expect(diseaseKnowledge[0]).toMatchObject({
      source: "Sri Lanka Department of Agriculture — RRDI",
      sourceUrl: expect.stringMatching(/^https:\/\//),
      retrievedAt: expect.any(Date),
      asOfDate: expect.any(Date),
      verified: true,
    });
  });
});
